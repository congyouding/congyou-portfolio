// Third lock for /admin: your own username and password, asked again after the browser is closed.
// Order of checks for every /admin request: Cloudflare Access (edge) -> Access JWT in code (guard) -> this password session.
// Settings (Cloudflare Pages environment variables, all secret):
//   ADMIN_USER             the username
//   ADMIN_PASS_HASH        made by `node scripts/hash-password.mjs`: pbkdf2$<iterations>$<salt b64url>$<hash b64url>
//   ADMIN_SESSION_SECRET   random text that signs the session cookie (the same script prints one)
// Any of them missing -> everything under /admin is refused (fail closed).
// The cookie has no Max-Age/Expires, so the browser drops it when it is closed. It also carries a hard
// 12-hour limit, because some browsers bring session cookies back when they restore the last tabs.
import { guard, json } from "./admin-stats.js";

export const COOKIE = "admin_session";
const SESSION_HOURS = 12;
const MAX_FAILS = 5, LOCK_MINUTES = 15;
const enc = new TextEncoder();
const b64u = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (s.length % 4)) % 4)), (c) => c.charCodeAt(0));

function sameBytes(a, b) { // constant time
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i];
  return d === 0;
}

export async function pbkdf2(password, salt, iterations) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256));
}

export async function makeHash(password, iterations = 100000) { // Cloudflare Workers allow at most 100000
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$${iterations}$${b64u(salt)}$${b64u(await pbkdf2(password, salt, iterations))}`;
}

export async function checkPassword(password, stored) {
  try {
    const [kind, it, salt, hash] = String(stored || "").trim().split("$");
    if (kind !== "pbkdf2" || !(+it > 0)) return false;
    return sameBytes(await pbkdf2(String(password), unb64u(salt), +it), unb64u(hash));
  } catch {
    return false;
  }
}

async function hmac(secret, data) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

export async function makeSession(secret, user, now) {
  const body = b64u(enc.encode(JSON.stringify({ u: user, exp: now + SESSION_HOURS * 3600 * 1000 })));
  return `${body}.${b64u(await hmac(secret, body))}`;
}

export async function readSession(secret, value, user, now) {
  try {
    const [body, sig] = String(value || "").split(".");
    if (!body || !sig || !sameBytes(unb64u(sig), await hmac(secret, body))) return false;
    const p = JSON.parse(new TextDecoder().decode(unb64u(body)));
    return p.u === user && p.exp > now;
  } catch {
    return false;
  }
}

function cookieValue(request, name) {
  for (const part of (request.headers.get("Cookie") || "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return "";
}

const sessionCookie = (v) => `${COOKIE}=${v}; Path=/admin; HttpOnly; Secure; SameSite=Strict`;
const clearCookie = () => `${COOKIE}=; Path=/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function loginPage(message = "", status = 200) {
  const html = `<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>後台登入</title>
<link rel="icon" href="/assets/brand/logo.svg" type="image/svg+xml">
<style>
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f6f8fb; color: #334155; font: 16px/1.7 Inter, "Noto Sans TC", system-ui, sans-serif; padding: 24px; }
  main { width: 100%; max-width: 380px; background: #fff; border: 1px solid #d5deea; border-radius: 16px; padding: 32px 28px; }
  img { display: block; height: 32px; width: auto; margin: 0 0 18px; }
  h1 { margin: 0 0 4px; color: #0b2545; font-size: 24px; }
  p { margin: 0 0 20px; font-size: 14px; color: #475569; }
  label { display: block; margin: 0 0 6px; color: #0b2545; font-size: 15px; font-weight: 700; }
  input { width: 100%; height: 44px; margin: 0 0 16px; padding: 0 12px; border: 1px solid #b8c6d9; border-radius: 10px; font: inherit; color: #0b2545; }
  input:focus-visible { outline: 2px solid #1f6feb; outline-offset: 1px; border-color: #1f6feb; }
  button { width: 100%; height: 46px; margin-top: 4px; border: 0; border-radius: 999px; background: #0b2545; color: #fff; font: inherit; font-weight: 700; cursor: pointer; }
  button:hover { background: #163a66; }
  button:focus-visible { outline: 2px solid #1f6feb; outline-offset: 3px; }
  .err { margin: 0 0 16px; padding: 10px 12px; border-radius: 10px; background: #fff7ed; border: 1px solid #fdba74; color: #7c2d12; font-size: 14px; }
  .back { display: block; margin-top: 18px; text-align: center; font-size: 14px; color: #1558c7; }
</style>
</head>
<body>
<main>
  <img src="/assets/brand/logo.svg" alt="">
  <h1>後台登入</h1>
  <p>關掉瀏覽器後要重新登入。</p>
  ${message ? `<p class="err" role="alert">${esc(message)}</p>` : ""}
  <form method="post" action="/admin/login">
    <label for="u">帳號</label>
    <input id="u" name="username" autocomplete="username" required autofocus>
    <label for="p">密碼</label>
    <input id="p" name="password" type="password" autocomplete="current-password" required>
    <button type="submit">登入</button>
  </form>
  <a class="back" href="/">回網站</a>
</main>
</body>
</html>`;
  return new Response(html, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

// Failed-attempt lock, kept per Access e-mail in D1 (no IP is stored). Without a database the lock is skipped;
// Cloudflare Access already keeps everyone else away from this page.
async function lockState(db, who, now) {
  if (!db) return null;
  await db.prepare("CREATE TABLE IF NOT EXISTS admin_login_fails (who TEXT PRIMARY KEY, fails INTEGER NOT NULL, until INTEGER NOT NULL)").run();
  return (await db.prepare("SELECT fails, until FROM admin_login_fails WHERE who = ?1").bind(who).first()) || { fails: 0, until: 0 };
}

async function handleLogin(request, env, who, now) {
  const db = env.DB;
  const st = await lockState(db, who, now);
  if (st && st.until > now) return loginPage(`錯誤太多次，請 ${Math.ceil((st.until - now) / 60000)} 分鐘後再試。`, 429);
  const form = await request.formData().catch(() => null);
  const user = String(form?.get("username") || ""), pass = String(form?.get("password") || "");
  const userOk = sameBytes(enc.encode(user), enc.encode(env.ADMIN_USER));
  const passOk = await checkPassword(pass, env.ADMIN_PASS_HASH); // always run, so a wrong username takes as long
  if (!userOk || !passOk) {
    if (st) {
      const fails = st.fails + 1, locked = fails >= MAX_FAILS;
      await db.prepare("INSERT INTO admin_login_fails (who, fails, until) VALUES (?1, ?2, ?3) ON CONFLICT(who) DO UPDATE SET fails = ?2, until = ?3")
        .bind(who, locked ? 0 : fails, locked ? now + LOCK_MINUTES * 60000 : 0).run();
      if (locked) return loginPage(`錯誤太多次，請 ${LOCK_MINUTES} 分鐘後再試。`, 429);
    }
    return loginPage("帳號或密碼不對。", 401);
  }
  if (st && (st.fails || st.until)) await db.prepare("DELETE FROM admin_login_fails WHERE who = ?1").bind(who).run();
  return new Response(null, { status: 303, headers: { Location: "/admin/", "Set-Cookie": sessionCookie(await makeSession(env.ADMIN_SESSION_SECRET, env.ADMIN_USER, now)), "Cache-Control": "no-store" } });
}

// Middleware for everything under /admin. next() serves the page or the API behind it.
export async function adminGate({ request, env, next }, opts = {}) {
  const g = await guard({ request, env }, opts);
  if (g.response) return g.response;
  const url = new URL(request.url), now = g.now, isApi = url.pathname.startsWith("/admin/api/");
  if (!env.ADMIN_USER || !env.ADMIN_PASS_HASH || !env.ADMIN_SESSION_SECRET) {
    return isApi ? json({ error: "password-not-configured" }, 503) : new Response("後台密碼尚未設定（ADMIN_USER、ADMIN_PASS_HASH、ADMIN_SESSION_SECRET），為了安全先關閉。", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  }
  if (url.pathname === "/admin/logout") {
    return new Response(null, { status: 303, headers: { Location: "/admin/", "Set-Cookie": clearCookie(), "Cache-Control": "no-store" } });
  }
  if (url.pathname === "/admin/login") {
    if (request.method !== "POST") return new Response(null, { status: 303, headers: { Location: "/admin/" } });
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return loginPage("請從後台登入頁送出。", 403);
    return handleLogin(request, env, String(g.user.email || "admin").toLowerCase(), now);
  }
  if (await readSession(env.ADMIN_SESSION_SECRET, cookieValue(request, COOKIE), env.ADMIN_USER, now)) {
    const res = await next();
    const out = new Response(res.body, res);
    out.headers.set("Cache-Control", "no-store");
    return out;
  }
  return isApi ? json({ error: "login-required" }, 401) : loginPage();
}
