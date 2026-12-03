// Private Google Search Console numbers for /admin (clicks, impressions, top queries and pages).
// Same Access check as the other /admin/api endpoints. Needs two settings; without them it answers { configured: false }:
//   GSC_SERVICE_ACCOUNT  the service account's JSON key (secret); the account is added in Search Console as a restricted user
//   GSC_SITE             the Search Console property, e.g. sc-domain:congyou727.com
// The key is only used to sign a short-lived token for Google; it never leaves the server.
import { guard, json } from "./admin-stats.js";
import { taiwanDay } from "./download-counter.js";

const SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const text = (s) => b64u(new TextEncoder().encode(s));

// The key file as pasted into the dashboard: tolerate a BOM, surrounding spaces, and a value that was
// JSON-encoded twice (wrapped in quotes with escaped inner quotes, as some JSON viewers copy it).
// The error says only how the value starts and how long it is, never the content.
export function parseKey(raw) {
  const v = String(raw).replace(/^﻿/, "").trim();
  try {
    let k = JSON.parse(v);
    if (typeof k === "string") k = JSON.parse(k);
    return k;
  } catch {
    const head = v.slice(0, 1) || "（空白）", tail = v.slice(-1) || "（空白）";
    throw new Error(`GSC_SERVICE_ACCOUNT 不是有效的 JSON（長度 ${v.length}，開頭「${head}」，結尾「${tail}」；完整金鑰檔約 2300 字元，應以 { 開頭、} 結尾）`);
  }
}

let tokenCache = null; // { key, token, until }
export function resetSearchCache() { tokenCache = null; }

async function accessToken(key, fetchFn, now) {
  if (tokenCache && tokenCache.key === key.client_email && tokenCache.until > now) return tokenCache.token;
  const pem = String(key.private_key || "").replace(/-----[A-Z ]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const priv = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const iat = Math.floor(now / 1000);
  const head = text(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const body = text(JSON.stringify({ iss: key.client_email, scope: SCOPE, aud: TOKEN_URL, iat, exp: iat + 3600 }));
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", priv, new TextEncoder().encode(`${head}.${body}`));
  const res = await fetchFn(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${head}.${body}.${b64u(sig)}` }),
  });
  const data = await res.json();
  if (!res.ok || !data.access_token) throw new Error(data.error_description || data.error || "token " + res.status);
  tokenCache = { key: key.client_email, token: data.access_token, until: now + 50 * 60 * 1000 };
  return data.access_token;
}

export async function handleSearch({ request, env }, opts = {}) {
  const g = await guard({ request, env }, opts);
  if (g.response) return g.response;
  if (!env.GSC_SERVICE_ACCOUNT || !env.GSC_SITE) return json({ configured: false });
  const fetchFn = opts.fetchFn || fetch;
  try {
    const key = parseKey(env.GSC_SERVICE_ACCOUNT);
    if (!key.client_email || !key.private_key) throw new Error("GSC_SERVICE_ACCOUNT 缺少 client_email 或 private_key");
    const token = await accessToken(key, fetchFn, g.now);
    const startDate = taiwanDay(g.now - 27 * 24 * 3600 * 1000), endDate = taiwanDay(g.now);
    const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(env.GSC_SITE)}/searchAnalytics/query`;
    const query = async (dimensions, rowLimit) => {
      const res = await fetchFn(url, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ startDate, endDate, dimensions, rowLimit }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "Search Console " + res.status);
      return data.rows || [];
    };
    const [byDay, byQuery, byPage] = await Promise.all([query(["date"], 60), query(["query"], 10), query(["page"], 10)]);
    const daily = byDay.map((r) => ({ day: r.keys[0], clicks: r.clicks, impressions: r.impressions }));
    const clicks = daily.reduce((a, r) => a + r.clicks, 0), impressions = daily.reduce((a, r) => a + r.impressions, 0);
    const position = impressions ? byDay.reduce((a, r) => a + r.position * r.impressions, 0) / impressions : 0;
    const top = (rows) => rows.map((r) => ({ key: r.keys[0], clicks: r.clicks, impressions: r.impressions, position: r.position }));
    return json({
      configured: true, today: endDate, start: startDate, daily,
      totals: { clicks, impressions, ctr: impressions ? clicks / impressions : 0, position },
      queries: top(byQuery), pages: top(byPage),
    });
  } catch (e) {
    return json({ configured: true, error: String(e.message || e).slice(0, 200) });
  }
}
