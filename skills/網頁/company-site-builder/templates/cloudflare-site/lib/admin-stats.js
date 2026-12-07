// Private stats API for /admin (Cloudflare Pages Function + D1).
// Two locks: Cloudflare Access sits in front of the URL, and this code also verifies the Access JWT itself.
// If Access is not configured (ACCESS_TEAM_DOMAIN / ACCESS_AUD missing) the API refuses everything: fail closed.
import { taiwanDay } from "./download-counter.js";

import { guard, json } from "./access.js";
export { guard, json, verifyAccessJwt, resetKeyCache } from "./access.js"; // 舊的 import 路徑仍可用


export async function handleStats({ request, env }, opts = {}) {
  if (!env.DB) return json({ error: "not-configured" }, 503);
  const g = await guard({ request, env }, opts);
  if (g.response) return g.response;
  const now = g.now;
  const since = taiwanDay(now - 59 * 24 * 3600 * 1000);
  const totals = await env.DB.prepare("SELECT file, SUM(count) AS total FROM downloads GROUP BY file").all();
  const daily = await env.DB.prepare("SELECT day, file, count FROM downloads WHERE day >= ?1 ORDER BY day").bind(since).all();
  return json({ today: taiwanDay(now), since, totals: totals.results || [], daily: daily.results || [] });
}
