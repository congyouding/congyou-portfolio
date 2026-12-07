// 後台共用的門：Cloudflare Access 憑證驗證（guard）與 JSON 回應。所有 /admin/api/* 和其他模組都從這裡 import。
// Two locks: Cloudflare Access sits in front of the URL, and this code also verifies the Access JWT itself.
// If Access is not configured (ACCESS_TEAM_DOMAIN / ACCESS_AUD missing) everything is refused: fail closed.
function b64urlToBytes(s) {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (s.length % 4)) % 4);
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}
export const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });

const keyCache = new Map(); // team -> { at, keys }
async function accessKeys(team, fetchFn, now) {
  const hit = keyCache.get(team);
  if (hit && now - hit.at < 10 * 60 * 1000) return hit.keys;
  const res = await fetchFn(`https://${team}/cdn-cgi/access/certs`);
  if (!res.ok) throw new Error("certs " + res.status);
  const { keys } = await res.json();
  keyCache.set(team, { at: now, keys });
  return keys;
}

export function resetKeyCache() { keyCache.clear(); }

// Returns the JWT payload when the token is genuine, issued for this Access app and not expired; otherwise null.
export async function verifyAccessJwt(token, { team, aud }, { fetchFn = fetch, now = Date.now() } = {}) {
  try {
    const [h, p, s] = String(token || "").split(".");
    if (!h || !p || !s) return null;
    const header = JSON.parse(new TextDecoder().decode(b64urlToBytes(h)));
    const payload = JSON.parse(new TextDecoder().decode(b64urlToBytes(p)));
    if (header.alg !== "RS256") return null;
    const jwk = (await accessKeys(team, fetchFn, now)).find((k) => k.kid === header.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64urlToBytes(s), new TextEncoder().encode(`${h}.${p}`));
    if (!ok) return null;
    if (payload.iss !== `https://${team}`) return null;
    if (![].concat(payload.aud || []).includes(aud)) return null;
    if (!payload.exp || payload.exp * 1000 <= now) return null;
    return payload;
  } catch {
    return null;
  }
}

// Shared door for every /admin/api/* endpoint: returns { user } for a genuine, allowed visitor, otherwise { response }.
// fetchFn/now are injectable for tests.
export async function guard({ request, env }, opts = {}) {
  const now = opts.now ?? Date.now();
  const team = String(env.ACCESS_TEAM_DOMAIN || "").replace(/^https?:\/\//, "").replace(/\/+$/, "");
  const aud = env.ACCESS_AUD;
  if (!team || !aud) return { response: json({ error: "not-configured" }, 503) };
  const user = await verifyAccessJwt(request.headers.get("Cf-Access-Jwt-Assertion"), { team, aud }, { fetchFn: opts.fetchFn, now });
  if (!user) return { response: json({ error: "forbidden" }, 403) };
  if (env.ADMIN_EMAIL && String(user.email || "").toLowerCase() !== env.ADMIN_EMAIL.toLowerCase()) return { response: json({ error: "forbidden" }, 403) };
  return { user, now };
}
