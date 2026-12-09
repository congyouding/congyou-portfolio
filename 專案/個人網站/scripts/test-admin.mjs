// Tests for the private stats API (lib/admin-stats.js): Access JWT checks and the fail-closed behaviour.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { handleStats, resetKeyCache } from "../lib/admin-stats.js";

const TEAM = "myteam.cloudflareaccess.com";
const AUD = "aud-123";
const NOW = Date.parse("2026-12-03T10:00:00Z");
const b64u = (buf) => Buffer.from(buf).toString("base64url");

const pair = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
const jwk = { ...(await crypto.subtle.exportKey("jwk", pair.publicKey)), kid: "k1", alg: "RS256" };
const fetchFn = async () => new Response(JSON.stringify({ keys: [jwk] }));

async function token({ aud = AUD, iss = `https://${TEAM}`, exp = NOW / 1000 + 3600, email = "me@example.com", key = pair.privateKey, kid = "k1", alg = "RS256" } = {}) {
  const h = b64u(JSON.stringify({ alg, kid })), p = b64u(JSON.stringify({ aud: [aud], iss, exp, email }));
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(`${h}.${p}`));
  return `${h}.${p}.${b64u(sig)}`;
}

const DB = {
  prepare: (sql) => {
    const run = () => ({ results: /GROUP BY/.test(sql) ? [{ file: "resume.pdf", total: 5 }] : [{ day: "2026-12-03", file: "resume.pdf", count: 5 }] });
    return { all: async () => run(), bind: () => ({ all: async () => run() }) };
  },
};
const ENV = { DB, ACCESS_TEAM_DOMAIN: TEAM, ACCESS_AUD: AUD };
const call = (jwt, env = ENV) =>
  handleStats({ request: new Request("https://x/admin/api/stats", { headers: jwt ? { "Cf-Access-Jwt-Assertion": jwt } : {} }), env }, { fetchFn, now: NOW });

beforeEach(() => resetKeyCache());

test("valid Access token gets the numbers, never cached", async () => {
  const res = await call(await token());
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("Cache-Control"), "no-store");
  const data = await res.json();
  assert.equal(data.today, "2026-12-03");
  assert.equal(data.totals[0].total, 5);
  assert.equal(data.daily[0].count, 5);
});

test("no configuration: refuses everything (fail closed)", async () => {
  assert.equal((await call(await token(), { DB })).status, 503);
  assert.equal((await call(await token(), { ...ENV, ACCESS_AUD: "" })).status, 503);
  assert.equal((await call(await token(), { ACCESS_TEAM_DOMAIN: TEAM, ACCESS_AUD: AUD })).status, 503);
});

test("rejected: no token, garbage, wrong audience, wrong issuer, expired, wrong algorithm", async () => {
  for (const t of [null, "abc", "a.b.c", await token({ aud: "other" }), await token({ iss: "https://evil.example" }), await token({ exp: NOW / 1000 - 10 }), await token({ alg: "none" })]) {
    assert.equal((await call(t)).status, 403);
  }
});

test("rejected: signed with a different key", async () => {
  const other = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
  assert.equal((await call(await token({ key: other.privateKey }))).status, 403);
});

test("rejected: tampered payload", async () => {
  const [h, , s] = (await token()).split(".");
  const forged = b64u(JSON.stringify({ aud: [AUD], iss: `https://${TEAM}`, exp: NOW / 1000 + 99999, email: "x@y.z" }));
  assert.equal((await call(`${h}.${forged}.${s}`)).status, 403);
});

test("ADMIN_EMAIL, when set, must match", async () => {
  assert.equal((await call(await token({ email: "me@example.com" }), { ...ENV, ADMIN_EMAIL: "ME@example.com" })).status, 200);
  assert.equal((await call(await token({ email: "other@example.com" }), { ...ENV, ADMIN_EMAIL: "me@example.com" })).status, 403);
});

test("certificate fetch failure: refuses instead of crashing", async () => {
  const res = await handleStats({ request: new Request("https://x/", { headers: { "Cf-Access-Jwt-Assertion": await token() } }), env: ENV }, { fetchFn: async () => new Response("no", { status: 500 }), now: NOW });
  assert.equal(res.status, 403);
});

// ---- visitor numbers (lib/admin-visits.js) ----
import { handleVisits } from "../lib/admin-visits.js";
const VENV = { ...ENV, CF_ACCOUNT_ID: "acc1", WEB_ANALYTICS_SITE_TAG: "site1", ANALYTICS_API_TOKEN: "tok1" };
const visitsCall = (jwt, env, gql) => {
  const calls = [];
  const fetchFn = async (url, init) => {
    if (String(url).includes("/cdn-cgi/access/certs")) return new Response(JSON.stringify({ keys: [jwk] }));
    calls.push({ url, init });
    return gql ? gql(url, init) : new Response("{}");
  };
  return handleVisits({ request: new Request("https://x/admin/api/visits", { headers: jwt ? { "Cf-Access-Jwt-Assertion": jwt } : {} }), env }, { fetchFn, now: NOW }).then((res) => ({ res, calls }));
};

test("visits: no token, wrong audience: refused before anything is asked of Cloudflare", async () => {
  for (const t of [null, await token({ aud: "other" })]) {
    const { res, calls } = await visitsCall(t, VENV);
    assert.equal(res.status, 403);
    assert.equal(calls.length, 0);
  }
});

test("visits: Access not configured: fail closed", async () => {
  const { res } = await visitsCall(await token(), { CF_ACCOUNT_ID: "a", WEB_ANALYTICS_SITE_TAG: "s", ANALYTICS_API_TOKEN: "t" });
  assert.equal(res.status, 503);
});

test("visits: analytics settings missing: configured false, no request sent", async () => {
  const { res, calls } = await visitsCall(await token(), ENV);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { configured: false });
  assert.equal(calls.length, 0);
});

test("visits: returns daily page views and visits, token only goes to Cloudflare", async () => {
  const gql = async () => new Response(JSON.stringify({ data: { viewer: { accounts: [{ rumPageloadEventsAdaptiveGroups: [{ count: 12, sum: { visits: 7 }, dimensions: { date: "2026-12-02" } }, { count: 3, sum: { visits: 2 }, dimensions: { date: "2026-12-03" } }] }] } } }));
  const { res, calls } = await visitsCall(await token(), VENV, gql);
  const data = await res.json();
  assert.equal(res.headers.get("Cache-Control"), "no-store");
  assert.equal(data.configured, true);
  assert.deepEqual(data.daily, [{ day: "2026-12-02", views: 12, visits: 7 }, { day: "2026-12-03", views: 3, visits: 2 }]);
  assert.equal(calls.length, 2);
  assert.ok(calls.every((c) => c.url === "https://api.cloudflare.com/client/v4/graphql" && c.init.headers.Authorization === "Bearer tok1"));
  const sent = JSON.parse(calls[0].init.body);
  assert.deepEqual(sent.variables, { account: "acc1", site: "site1", start: "2026-11-04", end: "2026-12-03" });
});

test("visits: top pages, sources, countries and devices; a failing detail query keeps the daily numbers", async () => {
  const day = [{ count: 3, sum: { visits: 2 }, dimensions: { date: "2026-12-03" } }];
  const ok = async (u, init) => {
    const q = JSON.parse(init.body).query;
    if (q.includes("pages:")) return new Response(JSON.stringify({ data: { viewer: { accounts: [{
      pages: [{ count: 9, dimensions: { requestPath: "/works/a/" } }], referrers: [{ count: 4, dimensions: { refererHost: "" } }],
      countries: [{ count: 7, dimensions: { countryName: "TW" } }], devices: [{ count: 5, dimensions: { deviceType: "mobile" } }] }] } } }));
    return new Response(JSON.stringify({ data: { viewer: { accounts: [{ rumPageloadEventsAdaptiveGroups: day }] } } }));
  };
  const a = await (await visitsCall(await token(), VENV, ok)).res.json();
  assert.deepEqual(a.detail, { pages: [{ key: "/works/a/", views: 9 }], referrers: [{ key: "", views: 4 }], countries: [{ key: "TW", views: 7 }], devices: [{ key: "mobile", views: 5 }] });
  const half = async (u, init) => JSON.parse(init.body).query.includes("pages:") ? new Response(JSON.stringify({ errors: [{ message: "unknown field" }] })) : ok(u, init);
  const b = await (await visitsCall(await token(), VENV, half)).res.json();
  assert.equal(b.daily.length, 1);
  assert.equal(b.detail, null);
  assert.equal(b.error, undefined);
});

test("visits: Cloudflare error is reported without leaking the token", async () => {
  const bad = await visitsCall(await token(), VENV, async () => new Response(JSON.stringify({ errors: [{ message: "not authorized" }] })));
  const data = await bad.res.json();
  assert.equal(data.configured, true);
  assert.match(data.error, /not authorized/);
  const down = await visitsCall(await token(), VENV, async () => { throw new Error("network down"); });
  assert.match((await down.res.json()).error, /network down/);
  assert.ok(!JSON.stringify(data).includes("tok1"));
});

// ---- Google Search Console (lib/admin-search.js) ----
import { handleSearch, resetSearchCache } from "../lib/admin-search.js";
const gpair = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
const pkcs8 = Buffer.from(await crypto.subtle.exportKey("pkcs8", gpair.privateKey)).toString("base64").match(/.{1,64}/g).join("\n");
const SA = JSON.stringify({ client_email: "svc@proj.iam.gserviceaccount.com", private_key: `-----BEGIN PRIVATE KEY-----\n${pkcs8}\n-----END PRIVATE KEY-----\n` });
const SENV = { ...ENV, GSC_SERVICE_ACCOUNT: SA, GSC_SITE: "sc-domain:example.com" };
const ROWS = { date: [{ keys: ["2026-12-01"], clicks: 2, impressions: 40, position: 8 }, { keys: ["2026-12-02"], clicks: 3, impressions: 60, position: 6 }], query: [{ keys: ["dotti"], clicks: 4, impressions: 70, position: 5 }], page: [{ keys: ["https://congyou727.com/"], clicks: 5, impressions: 100, position: 7 }] };
function searchCall(jwt, env, { tokenReply, apiReply } = {}) {
  const calls = [];
  const fetchFn = async (url, init) => {
    url = String(url);
    if (url.includes("/cdn-cgi/access/certs")) return new Response(JSON.stringify({ keys: [jwk] }));
    calls.push({ url, init });
    if (url === "https://oauth2.googleapis.com/token") return tokenReply ? tokenReply(init) : new Response(JSON.stringify({ access_token: "gtok" }));
    if (apiReply) return apiReply(url, init);
    const dim = JSON.parse(init.body).dimensions[0];
    return new Response(JSON.stringify({ rows: ROWS[dim] }));
  };
  return handleSearch({ request: new Request("https://x/admin/api/search", { headers: jwt ? { "Cf-Access-Jwt-Assertion": jwt } : {} }), env }, { fetchFn, now: NOW }).then((res) => ({ res, calls }));
}
beforeEach(() => resetSearchCache());

test("search: not logged in: refused before Google is contacted", async () => {
  const { res, calls } = await searchCall(null, SENV);
  assert.equal(res.status, 403);
  assert.equal(calls.length, 0);
});

test("search: settings missing: configured false", async () => {
  const { res, calls } = await searchCall(await token(), ENV);
  assert.deepEqual(await res.json(), { configured: false });
  assert.equal(calls.length, 0);
});

test("search: signs a correct service-account token and returns totals, queries and pages", async () => {
  const { res, calls } = await searchCall(await token(), SENV);
  const data = await res.json();
  assert.equal(res.headers.get("Cache-Control"), "no-store");
  assert.equal(data.configured, true);
  assert.deepEqual(data.totals, { clicks: 5, impressions: 100, ctr: 0.05, position: (8 * 40 + 6 * 60) / 100 });
  assert.deepEqual(data.daily, [{ day: "2026-12-01", clicks: 2, impressions: 40 }, { day: "2026-12-02", clicks: 3, impressions: 60 }]);
  assert.equal(data.queries[0].key, "dotti");
  assert.equal(data.pages[0].key, "https://congyou727.com/");
  // the assertion sent to Google is a genuine RS256 JWT for the right account and scope
  const tokenCall = calls.find((c) => c.url === "https://oauth2.googleapis.com/token");
  const form = tokenCall.init.body;
  assert.equal(form.get("grant_type"), "urn:ietf:params:oauth:grant-type:jwt-bearer");
  const [h, p, s] = form.get("assertion").split(".");
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", gpair.publicKey, Buffer.from(s, "base64url"), new TextEncoder().encode(`${h}.${p}`));
  assert.equal(ok, true);
  const claims = JSON.parse(Buffer.from(p, "base64url").toString());
  assert.equal(claims.iss, "svc@proj.iam.gserviceaccount.com");
  assert.equal(claims.scope, "https://www.googleapis.com/auth/webmasters.readonly");
  assert.equal(claims.aud, "https://oauth2.googleapis.com/token");
  // Search Console is queried for the right property with the bearer token
  const api = calls.filter((c) => c.url.includes("searchAnalytics/query"));
  assert.equal(api.length, 3);
  assert.ok(api[0].url.includes(encodeURIComponent("sc-domain:example.com")));
  assert.equal(api[0].init.headers.Authorization, "Bearer gtok");
});

test("search: the Google token is reused, not requested every time", async () => {
  await searchCall(await token(), SENV);
  const { calls } = await searchCall(await token(), SENV);
  assert.equal(calls.filter((c) => c.url === "https://oauth2.googleapis.com/token").length, 0);
});

test("search: bad key, Google refusal and API errors are reported without leaking the key", async () => {
  const badJson = await (await searchCall(await token(), { ...SENV, GSC_SERVICE_ACCOUNT: "not json" })).res.json();
  assert.match(badJson.error, /JSON/);
  assert.match(badJson.error, /長度 8/);
  const cut = await (await searchCall(await token(), { ...SENV, GSC_SERVICE_ACCOUNT: SA.slice(0, 200) })).res.json();
  assert.match(cut.error, /結尾「[^」]+」/);
  assert.ok(!cut.error.includes("client_email"));
  for (const wrapped of ["  " + SA + "  \n", "﻿" + SA, JSON.stringify(SA)]) { // spaces, BOM, double-encoded: all accepted
    resetSearchCache();
    const ok = await (await searchCall(await token(), { ...SENV, GSC_SERVICE_ACCOUNT: wrapped })).res.json();
    assert.equal(ok.error, undefined);
    assert.equal(ok.configured, true);
  }
  resetSearchCache();
  const noKey = await (await searchCall(await token(), { ...SENV, GSC_SERVICE_ACCOUNT: JSON.stringify({ client_email: "a@b" }) })).res.json();
  assert.match(noKey.error, /private_key/);
  const denied = await (await searchCall(await token(), SENV, { tokenReply: () => new Response(JSON.stringify({ error: "invalid_grant", error_description: "Invalid JWT Signature." }), { status: 400 }) })).res.json();
  assert.match(denied.error, /Invalid JWT/);
  resetSearchCache();
  const forbidden = await (await searchCall(await token(), SENV, { apiReply: () => new Response(JSON.stringify({ error: { message: "User does not have sufficient permission for site" } }), { status: 403 }) })).res.json();
  assert.match(forbidden.error, /sufficient permission/);
  for (const d of [badJson, noKey, denied, forbidden]) assert.ok(!JSON.stringify(d).includes("PRIVATE KEY"));
});

// ---- password login (lib/admin-login.js, functions/admin/_middleware.js) ----
import { adminGate, makeHash, checkPassword, makeSession, COOKIE } from "../lib/admin-login.js";
const PASS = "correct horse battery";
const LENV = { ...ENV, DB: undefined, ADMIN_USER: "congyou", ADMIN_PASS_HASH: await makeHash(PASS, 1000), ADMIN_SESSION_SECRET: "s3cret-for-tests" };
function failsDb() { // just enough of D1 for the lock table
  const rows = new Map();
  return {
    rows,
    prepare: (sql) => {
      const stmt = (args = []) => ({
        run: async () => {
          if (/^INSERT/.test(sql)) rows.set(args[0], { fails: args[1], until: args[2] });
          if (/^DELETE/.test(sql)) rows.delete(args[0]);
          return {};
        },
        first: async () => rows.get(args[0]) || null,
      });
      return { ...stmt(), bind: (...a) => stmt(a) };
    },
  };
}
async function gate(path, { env = LENV, jwt, cookie, form, method, origin, now = NOW } = {}) {
  const headers = {};
  if (jwt !== null) headers["Cf-Access-Jwt-Assertion"] = jwt || (await token());
  if (cookie) headers.Cookie = cookie;
  if (origin) headers.Origin = origin;
  let body;
  if (form) { body = new URLSearchParams(form); method = "POST"; }
  let nextCalled = false;
  const next = async () => { nextCalled = true; return new Response("DASHBOARD", { headers: { "Cache-Control": "public, max-age=600" } }); };
  const res = await adminGate({ request: new Request("https://congyou727.com" + path, { method: method || "GET", headers, body }), env, next }, { fetchFn, now });
  return { res, nextCalled };
}
const sessionFrom = (res) => (res.headers.get("Set-Cookie") || "").split(";")[0];

test("login: without Access the password page is not even shown", async () => {
  const { res, nextCalled } = await gate("/admin/", { jwt: null });
  assert.equal(res.status, 403);
  assert.equal(nextCalled, false);
});

test("login: password settings missing: page and API are closed", async () => {
  for (const p of ["/admin/", "/admin/api/stats"]) {
    const { res, nextCalled } = await gate(p, { env: ENV });
    assert.equal(res.status, 503);
    assert.equal(nextCalled, false);
  }
});

test("login: no session: page shows the login form, API answers 401", async () => {
  const page = await gate("/admin/");
  assert.equal(page.res.status, 200);
  assert.match(await page.res.text(), /<form method="post" action="\/admin\/login">/);
  assert.equal(page.nextCalled, false);
  const api = await gate("/admin/api/visits");
  assert.equal(api.res.status, 401);
  assert.equal(api.nextCalled, false);
});

test("login: wrong username or password: refused, no cookie", async () => {
  for (const form of [{ username: "congyou", password: "nope" }, { username: "someone", password: PASS }, {}]) {
    const { res } = await gate("/admin/login", { form });
    assert.equal(res.status, 401);
    assert.equal(res.headers.get("Set-Cookie"), null);
    assert.match(await res.text(), /帳號或密碼不對/);
  }
});

test("login: right password gives a browser-session cookie that opens the page and the API", async () => {
  const { res } = await gate("/admin/login", { form: { username: "congyou", password: PASS }, origin: "https://congyou727.com" });
  assert.equal(res.status, 303);
  assert.equal(res.headers.get("Location"), "/admin/");
  const set = res.headers.get("Set-Cookie");
  assert.match(set, /HttpOnly/); assert.match(set, /Secure/); assert.match(set, /SameSite=Strict/); assert.match(set, /Path=\/admin/);
  assert.doesNotMatch(set, /Max-Age|Expires/i, "no lifetime, so closing the browser ends it");
  const page = await gate("/admin/", { cookie: sessionFrom(res) });
  assert.equal(page.nextCalled, true);
  assert.equal(await page.res.text(), "DASHBOARD");
  assert.equal(page.res.headers.get("Cache-Control"), "no-store");
  assert.equal((await gate("/admin/api/stats", { cookie: sessionFrom(res) })).nextCalled, true);
});

test("login: forged, other-secret, expired and other-user sessions are refused", async () => {
  const good = await makeSession(LENV.ADMIN_SESSION_SECRET, "congyou", NOW);
  const cases = [
    good.slice(0, -2) + "xx",
    await makeSession("other-secret", "congyou", NOW),
    await makeSession(LENV.ADMIN_SESSION_SECRET, "someone", NOW),
  ];
  for (const v of cases) assert.equal((await gate("/admin/", { cookie: `${COOKIE}=${v}` })).nextCalled, false);
  assert.equal((await gate("/admin/", { cookie: `${COOKIE}=${good}`, now: NOW + 13 * 3600 * 1000 })).nextCalled, false, "12-hour hard limit");
});

test("login: a form posted from another site is refused", async () => {
  const { res } = await gate("/admin/login", { form: { username: "congyou", password: PASS }, origin: "https://evil.example" });
  assert.equal(res.status, 403);
  assert.equal(res.headers.get("Set-Cookie"), null);
});

test("login: five wrong tries lock for 15 minutes, even the right password", async () => {
  const db = failsDb(), env = { ...LENV, DB: db };
  for (let i = 0; i < 4; i++) assert.equal((await gate("/admin/login", { env, form: { username: "congyou", password: "bad" } })).res.status, 401);
  assert.equal((await gate("/admin/login", { env, form: { username: "congyou", password: "bad" } })).res.status, 429);
  assert.equal((await gate("/admin/login", { env, form: { username: "congyou", password: PASS } })).res.status, 429);
  const later = await gate("/admin/login", { env, form: { username: "congyou", password: PASS }, now: NOW + 16 * 60000 });
  assert.equal(later.res.status, 303);
  assert.equal(db.rows.size, 0, "a good login clears the count");
});

test("login: logout clears the cookie", async () => {
  const { res } = await gate("/admin/logout");
  assert.equal(res.status, 303);
  assert.match(res.headers.get("Set-Cookie"), /Max-Age=0/);
});

test("login: password hash check", async () => {
  const h = await makeHash("abc", 1000);
  assert.equal(await checkPassword("abc", h), true);
  assert.equal(await checkPassword("abd", h), false);
  assert.equal(await checkPassword("abc", "garbage"), false);
  assert.equal(await checkPassword("abc", ""), false);
});

// ---- clicks and behaviour from PostHog (lib/admin-behavior.js) ----
import { handleBehavior, QUERIES } from "../lib/admin-behavior.js";
const PENV = { ...ENV, POSTHOG_PERSONAL_API_KEY: "phx_secret1", POSTHOG_PROJECT_ID: "802318" };
const behaviorCall = (jwt, env, ph) => {
  const calls = [];
  const fetchFn = async (url, init) => {
    if (String(url).includes("/cdn-cgi/access/certs")) return new Response(JSON.stringify({ keys: [jwk] }));
    calls.push({ url, init });
    return ph ? ph(url, init) : new Response("{}");
  };
  return handleBehavior({ request: new Request("https://x/admin/api/behavior", { headers: jwt ? { "Cf-Access-Jwt-Assertion": jwt } : {} }), env }, { fetchFn, now: NOW }).then((res) => ({ res, calls }));
};
const which = (init) => Object.keys(QUERIES).find((k) => QUERIES[k] === JSON.parse(init.body).query.query);

test("behavior: not logged in or Access missing: refused before PostHog is contacted", async () => {
  const a = await behaviorCall(null, PENV);
  assert.equal(a.res.status, 403);
  assert.equal(a.calls.length, 0);
  const b = await behaviorCall(await token(), { POSTHOG_PERSONAL_API_KEY: "k", POSTHOG_PROJECT_ID: "1" });
  assert.equal(b.res.status, 503);
});

test("behavior: settings missing: configured false, no request sent", async () => {
  const { res, calls } = await behaviorCall(await token(), ENV);
  assert.deepEqual(await res.json(), { configured: false });
  assert.equal(calls.length, 0);
});

test("behavior: returns daily numbers and lists; key only goes to PostHog; a failing list keeps the rest", async () => {
  const rows = {
    daily: [["2026-12-02", 12, 5, 30, 1], ["2026-12-03", "4", "2", "6", "0"]],
    clicks: [["閱讀紀錄", "/", 7], [null, "/works/dotti", 2]],
    scroll: [["/", 9, 64]],
    entry: [["/", 5]],
    exit: [["/works/toolkit", 3]],
  };
  const ph = async (u, init) => which(init) === "exit" ? new Response(JSON.stringify({ detail: "boom" }), { status: 500 }) : new Response(JSON.stringify({ results: rows[which(init)] }));
  const { res, calls } = await behaviorCall(await token(), PENV, ph);
  const d = await res.json();
  assert.equal(res.headers.get("Cache-Control"), "no-store");
  assert.equal(d.configured, true);
  assert.equal(d.today, "2026-12-03");
  assert.deepEqual(d.daily[1], { day: "2026-12-03", views: 4, visits: 2, clicks: 6, rage: 0 });
  assert.deepEqual(d.clicks, [{ label: "閱讀紀錄", page: "/", n: 7 }, { label: "", page: "/works/dotti", n: 2 }]);
  assert.deepEqual(d.scroll, [{ key: "/", n: 9, scroll: 64 }]);
  assert.deepEqual(d.entry, [{ key: "/", n: 5 }]);
  assert.equal(d.exit, null);
  assert.equal(calls.length, 5);
  assert.ok(calls.every((c) => c.url === "https://us.posthog.com/api/projects/802318/query/" && c.init.headers.Authorization === "Bearer phx_secret1"));
  assert.ok(!JSON.stringify(d).includes("phx_secret1"));
});

test("behavior: PostHog error on the main query is reported without leaking the key", async () => {
  const bad = await behaviorCall(await token(), PENV, async () => new Response(JSON.stringify({ detail: "Invalid personal API key." }), { status: 401 }));
  const d = await bad.res.json();
  assert.match(d.error, /Invalid personal API key/);
  assert.ok(!JSON.stringify(d).includes("phx_secret1"));
  const down = await behaviorCall(await token(), PENV, async () => { throw new Error("network down"); });
  assert.match((await down.res.json()).error, /network down/);
});
