// Private visitor numbers for /admin: page views and visits from Cloudflare Web Analytics (GraphQL Analytics API).
// Behind the same Access check as the download stats. Needs three settings; without them it answers { configured: false }.
//   CF_ACCOUNT_ID, WEB_ANALYTICS_SITE_TAG, ANALYTICS_API_TOKEN (token with only "Account Analytics: Read").
// Web Analytics uses no cookies, so it cannot count unique people: "visits" is the closest number.
import { guard, json } from "./admin-stats.js";
import { taiwanDay } from "./download-counter.js";

const QUERY = `query ($account: String!, $site: String!, $start: Date!, $end: Date!) {
  viewer { accounts(filter: { accountTag: $account }) {
    rumPageloadEventsAdaptiveGroups(filter: { siteTag: $site, date_geq: $start, date_leq: $end }, limit: 100, orderBy: [date_ASC]) {
      count
      sum { visits }
      dimensions { date }
    }
  } }
}`;

// Top lists for the same period, asked separately so that a problem here never hides the daily numbers.
const group = (alias, dim) => `${alias}: rumPageloadEventsAdaptiveGroups(filter: $f, limit: 10, orderBy: [count_DESC]) { count dimensions { ${dim} } }`;
const DETAIL = `query ($account: String!, $f: AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject!) {
  viewer { accounts(filter: { accountTag: $account }) {
    ${group("pages", "requestPath")}
    ${group("referrers", "refererHost")}
    ${group("countries", "countryName")}
    ${group("devices", "deviceType")}
  } }
}`;
const top = (rows, dim) => (rows || []).map((r) => ({ key: r.dimensions?.[dim] || "", views: r.count }));

async function gql(fetchFn, token, query, variables) {
  const res = await fetchFn("https://api.cloudflare.com/client/v4/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  const body = await res.json();
  if (!res.ok || (body.errors && body.errors.length)) throw new Error(res.ok ? body.errors[0].message : "HTTP " + res.status);
  return body.data?.viewer?.accounts?.[0] || {};
}

export async function handleVisits({ request, env }, opts = {}) {
  const g = await guard({ request, env }, opts);
  if (g.response) return g.response;
  const account = env.CF_ACCOUNT_ID, site = env.WEB_ANALYTICS_SITE_TAG, token = env.ANALYTICS_API_TOKEN;
  if (!account || !site || !token) return json({ configured: false });
  const fetchFn = opts.fetchFn || fetch;
  try {
    const start = taiwanDay(g.now - 29 * 24 * 3600 * 1000), end = taiwanDay(g.now);
    const [main, detail] = await Promise.all([
      gql(fetchFn, token, QUERY, { account, site, start, end }),
      gql(fetchFn, token, DETAIL, { account, f: { siteTag: site, date_geq: start, date_leq: end } }).catch(() => null),
    ]);
    const rows = main.rumPageloadEventsAdaptiveGroups || [];
    return json({
      configured: true, today: end,
      daily: rows.map((r) => ({ day: r.dimensions.date, views: r.count, visits: r.sum?.visits ?? 0 })),
      detail: detail && { pages: top(detail.pages, "requestPath"), referrers: top(detail.referrers, "refererHost"), countries: top(detail.countries, "countryName"), devices: top(detail.devices, "deviceType") },
    });
  } catch (e) {
    return json({ configured: true, error: String(e.message || e).slice(0, 200) });
  }
}
