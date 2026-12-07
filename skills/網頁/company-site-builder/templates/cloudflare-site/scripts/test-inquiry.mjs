// 詢價表單與後台清單的測試（lib/inquiry.js）。
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { handleInquiry, handleAdminInquiries, validate, CATEGORIES } from "../lib/inquiry.js";
import { resetKeyCache } from "../lib/access.js";

const NOW = Date.parse("2026-12-07T02:00:00Z");
function fakeDB() {
  const rows = []; let id = 0;
  return {
    rows,
    prepare(sql) {
      const st = { args: [], bind(...a) { st.args = a; return st; },
        async run() {
          if (sql.startsWith("INSERT")) { const [created_at, name, company, email, phone, category, qty, message] = st.args; rows.push({ id: ++id, created_at, name, company, email, phone, category, qty, message, status: "new" }); }
          if (sql.startsWith("UPDATE")) { const r = rows.find((x) => x.id === st.args[1]); if (r) r.status = st.args[0]; }
          return {};
        },
        async first() { const [email, since] = st.args; return { n: rows.filter((r) => r.email === email && r.created_at > since).length }; },
        async all() { return { results: [...rows].reverse() }; } };
      return st;
    },
  };
}
const GOOD = { name: "王小明", company: "測試公司", email: "a@example.com", phone: "", category: CATEGORIES[0], qty: "50", message: "想詢問 SUS304 軸件報價" };
const form = (o, headers = {}) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.append(k, v); return new Request("https://x.test/api/inquiry", { method: "POST", body: f, headers }); };
const jsonReq = (o) => new Request("https://x.test/api/inquiry", { method: "POST", body: JSON.stringify(o), headers: { "Content-Type": "application/json" } });

test("表單送出：存進資料庫，303 回到聯絡頁並帶 sent=1", async () => {
  const DB = fakeDB();
  const res = await handleInquiry({ request: form(GOOD), env: { DB } }, { now: NOW });
  assert.equal(res.status, 303);
  assert.match(res.headers.get("Location"), /sent=1/);
  assert.equal(DB.rows.length, 1);
  assert.equal(DB.rows[0].status, "new");
});

test("JSON 送出回 201；欄位錯誤回 400 並列出欄位", async () => {
  const DB = fakeDB();
  assert.equal((await handleInquiry({ request: jsonReq(GOOD), env: { DB } }, { now: NOW })).status, 201);
  const bad = await handleInquiry({ request: jsonReq({ ...GOOD, email: "nope", category: "亂填" }), env: { DB: fakeDB() } }, { now: NOW });
  assert.equal(bad.status, 400);
  assert.deepEqual((await bad.json()).fields.sort(), ["category", "email"]);
});

test("沒有資料庫：拒收，不假裝成功（fail closed）", async () => {
  const res = await handleInquiry({ request: form(GOOD), env: {} }, { now: NOW });
  assert.match(res.headers.get("Location"), /err=closed/);
});

test("機器人填了隱藏欄位：回成功但不存", async () => {
  const DB = fakeDB();
  await handleInquiry({ request: form({ ...GOOD, website: "spam" }), env: { DB } }, { now: NOW });
  assert.equal(DB.rows.length, 0);
});

test("同一個 Email 一分鐘內只收一次；別的網站送來的拒絕", async () => {
  const DB = fakeDB();
  await handleInquiry({ request: form(GOOD), env: { DB } }, { now: NOW });
  const again = await handleInquiry({ request: form(GOOD), env: { DB } }, { now: NOW + 10_000 });
  assert.match(again.headers.get("Location"), /err=wait/);
  assert.equal(DB.rows.length, 1);
  const cross = await handleInquiry({ request: form(GOOD, { Origin: "https://evil.example" }), env: { DB } }, { now: NOW });
  assert.equal(cross.status, 403);
});

test("太長的欄位被擋下", () => {
  assert.deepEqual(validate({ ...GOOD, message: "x".repeat(2001) }).errors, ["message"]);
});

// 後台：Access 驗證用和 test-admin.mjs 一樣的做法
const TEAM = "myteam.cloudflareaccess.com", AUD = "aud-123";
const b64u = (buf) => Buffer.from(buf).toString("base64url");
const pair = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
const jwk = { ...(await crypto.subtle.exportKey("jwk", pair.publicKey)), kid: "k1", alg: "RS256" };
const fetchFn = async () => new Response(JSON.stringify({ keys: [jwk] }));
async function token() {
  const h = b64u(JSON.stringify({ alg: "RS256", kid: "k1" })), p = b64u(JSON.stringify({ aud: [AUD], iss: `https://${TEAM}`, exp: NOW / 1000 + 3600, email: "me@example.com" }));
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey, new TextEncoder().encode(`${h}.${p}`));
  return `${h}.${p}.${b64u(sig)}`;
}
beforeEach(() => resetKeyCache());
const admin = async (DB, init = {}, jwt = true) => handleAdminInquiries({ request: new Request("https://x.test/admin/api/inquiries", { ...init, headers: { ...(jwt ? { "Cf-Access-Jwt-Assertion": await token() } : {}), ...(init.headers || {}) } }), env: { DB, ACCESS_TEAM_DOMAIN: TEAM, ACCESS_AUD: AUD } }, { fetchFn, now: NOW });

test("後台：沒登入看不到清單", async () => {
  assert.equal((await admin(fakeDB(), {}, false)).status, 403);
});

test("後台：看清單、改狀態；改狀態要帶 X-App 標頭，狀態值要合法", async () => {
  const DB = fakeDB();
  await handleInquiry({ request: form(GOOD), env: { DB } }, { now: NOW });
  const list = await (await admin(DB)).json();
  assert.equal(list.items.length, 1);
  const post = (body, headers = { "X-App": "1" }) => admin(DB, { method: "POST", body: JSON.stringify(body), headers });
  assert.equal((await post({ id: 1, status: "replied" }, {})).status, 403);
  assert.equal((await post({ id: 1, status: "deleted" })).status, 400);
  assert.equal((await post({ id: 1, status: "replied" })).status, 200);
  assert.equal(DB.rows[0].status, "replied");
});
