// Tests for the résumé download counter (lib/download-counter.js) with a fake D1 database.
import { test } from "node:test";
import assert from "node:assert/strict";
import { countDownload, shouldCount, taiwanDay } from "../lib/download-counter.js";

function fakeDB() {
  const writes = [];
  return {
    writes,
    prepare: (sql) => ({ bind: (...args) => ({ run: async () => writes.push({ sql, args }) }) }),
  };
}

async function hit({ file = "resume.pdf", method = "GET", headers = {}, status = 200, db = fakeDB() } = {}) {
  const pending = [];
  const res = await countDownload({
    request: new Request("https://congyou727.com/assets/" + file, { method, headers }),
    env: { DB: db },
    params: { file },
    next: async () => new Response(status === 304 ? null : "pdf", { status }),
    waitUntil: (p) => pending.push(p),
  });
  await Promise.all(pending);
  return { res, writes: db.writes };
}

test("a normal download is counted once and the PDF is still served", async () => {
  const { res, writes } = await hit({ headers: { "User-Agent": "Mozilla/5.0 Chrome/140" } });
  assert.equal(res.status, 200);
  assert.equal(await res.text(), "pdf");
  assert.equal(writes.length, 1);
  assert.deepEqual(writes[0].args.slice(1), ["resume.pdf"]);
});

test("English résumé is counted under its own name", async () => {
  const { writes } = await hit({ file: "resume-en.pdf" });
  assert.equal(writes[0].args[1], "resume-en.pdf");
});

test("not counted: HEAD, later Range pieces, bots, 304, other files", async () => {
  assert.equal((await hit({ method: "HEAD" })).writes.length, 0);
  assert.equal((await hit({ headers: { Range: "bytes=65536-131071" } })).writes.length, 0);
  assert.equal((await hit({ headers: { "User-Agent": "Googlebot/2.1" } })).writes.length, 0);
  assert.equal((await hit({ headers: { "User-Agent": "facebookexternalhit/1.1" } })).writes.length, 0);
  assert.equal((await hit({ status: 304 })).writes.length, 0);
  assert.equal((await hit({ file: "og.png" })).writes.length, 0);
});

test("first Range piece is counted", () => {
  assert.equal(shouldCount(new Request("https://x/", { headers: { Range: "bytes=0-65535" } })), true);
});

test("no database (preview deploys): PDF served, nothing written", async () => {
  const res = await countDownload({
    request: new Request("https://x/assets/resume.pdf"), env: {}, params: { file: "resume.pdf" },
    next: async () => new Response("pdf"), waitUntil: () => assert.fail("should not write"),
  });
  assert.equal(res.status, 200);
});

test("a database error does not break the download", async () => {
  const pending = [];
  const res = await countDownload({
    request: new Request("https://x/assets/resume.pdf"),
    env: { DB: { prepare: () => ({ bind: () => ({ run: async () => { throw new Error("D1 down"); } }) }) } },
    params: { file: "resume.pdf" }, next: async () => new Response("pdf"), waitUntil: (p) => pending.push(p),
  });
  await Promise.all(pending);
  assert.equal(res.status, 200);
});

test("day uses Taiwan time (UTC+8)", () => {
  assert.equal(taiwanDay(Date.parse("2026-12-03T17:00:00Z")), "2026-12-04");
  assert.equal(taiwanDay(Date.parse("2026-12-03T15:59:00Z")), "2026-12-03");
});
