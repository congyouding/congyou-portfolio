// Private "clicks and behaviour" numbers for /admin, read from PostHog (HogQL query API).
// Behind the same Access check as the other admin APIs. Needs two settings; without them it answers { configured: false }.
//   POSTHOG_PERSONAL_API_KEY (secret, personal API key with only "Query: Read"), POSTHOG_PROJECT_ID (802318).
//   POSTHOG_HOST is optional (default https://us.posthog.com).
// The site runs PostHog in cookieless mode, so "visits" = sessions, never people.
import { guard, json } from "./admin-stats.js";
import { taiwanDay } from "./download-counter.js";

const SINCE = "timestamp > now() - INTERVAL 30 DAY";
export const QUERIES = {
  daily: `SELECT toDate(toTimeZone(timestamp, 'Asia/Taipei')) AS day,
      countIf(event = '$pageview') AS views,
      uniqIf($session_id, event = '$pageview') AS visits,
      countIf(event = '$autocapture') AS clicks,
      countIf(event = '$rageclick') AS rage
    FROM events WHERE ${SINCE} AND event IN ('$pageview', '$autocapture', '$rageclick')
    GROUP BY day ORDER BY day`,
  clicks: `SELECT coalesce(nullIf(arrayElement(elements_chain_texts, 1), ''), nullIf(elements_chain_href, ''), '') AS label,
      properties.$pathname AS page, count() AS n
    FROM events WHERE event = '$autocapture' AND ${SINCE}
    GROUP BY label, page ORDER BY n DESC LIMIT 10`,
  scroll: `SELECT properties.$pathname AS page, count() AS n,
      round(avg(toFloat(properties.$prev_pageview_max_scroll_percentage)) * 100) AS scroll
    FROM events WHERE event = '$pageleave' AND ${SINCE}
    GROUP BY page ORDER BY n DESC LIMIT 10`,
  entry: `SELECT page, count() AS n FROM (
      SELECT $session_id AS sid, argMin(properties.$pathname, timestamp) AS page
      FROM events WHERE event = '$pageview' AND ${SINCE} GROUP BY sid)
    GROUP BY page ORDER BY n DESC LIMIT 10`,
  exit: `SELECT page, count() AS n FROM (
      SELECT $session_id AS sid, argMax(properties.$pathname, timestamp) AS page
      FROM events WHERE event = '$pageview' AND ${SINCE} GROUP BY sid)
    GROUP BY page ORDER BY n DESC LIMIT 10`,
};

async function hogql(fetchFn, { host, project, key }, query) {
  const res = await fetchFn(`${host}/api/projects/${encodeURIComponent(project)}/query/`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: { kind: "HogQLQuery", query } }),
  });
  let body = {};
  try { body = await res.json(); } catch { /* not JSON */ }
  if (!res.ok) throw new Error(body.detail || body.error || "HTTP " + res.status);
  return body.results || [];
}

const num = (v) => Number(v) || 0;

export async function handleBehavior({ request, env }, opts = {}) {
  const g = await guard({ request, env }, opts);
  if (g.response) return g.response;
  const key = env.POSTHOG_PERSONAL_API_KEY, project = env.POSTHOG_PROJECT_ID;
  if (!key || !project) return json({ configured: false });
  const cfg = { key, project, host: String(env.POSTHOG_HOST || "https://us.posthog.com").replace(/\/+$/, "") };
  const fetchFn = opts.fetchFn || fetch;
  try {
    const daily = await hogql(fetchFn, cfg, QUERIES.daily); // the main numbers: if this fails, report it
    // Lists are asked separately so that one failing list never hides the others.
    const [clicks, scroll, entry, exit] = await Promise.all(
      ["clicks", "scroll", "entry", "exit"].map((k) => hogql(fetchFn, cfg, QUERIES[k]).catch(() => null)),
    );
    const pages = (rows) => rows && rows.map((r) => ({ key: r[0] || "", n: num(r[1]) }));
    return json({
      configured: true,
      today: taiwanDay(g.now),
      daily: daily.map((r) => ({ day: String(r[0]).slice(0, 10), views: num(r[1]), visits: num(r[2]), clicks: num(r[3]), rage: num(r[4]) })),
      clicks: clicks && clicks.map((r) => ({ label: r[0] || "", page: r[1] || "", n: num(r[2]) })),
      scroll: scroll && scroll.map((r) => ({ key: r[0] || "", n: num(r[1]), scroll: num(r[2]) })),
      entry: pages(entry),
      exit: pages(exit),
    });
  } catch (e) {
    return json({ configured: true, error: String(e.message || e).slice(0, 200) });
  }
}
