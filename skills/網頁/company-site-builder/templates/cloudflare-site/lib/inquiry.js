// 詢價表單：公開的 POST /api/inquiry（存進 D1），後台的 GET／POST /admin/api/inquiries（看清單、改狀態）。
// 不存 IP、不用 cookie。沒有 DB 綁定就拒收（fail closed），不會假裝收到。
import { guard, json } from "./access.js";

// 類別要和 front/contact.html 的 <option> 完全一樣（後端只收這幾個值）
export const CATEGORIES = ["[佔位] 類別一", "[佔位] 類別二", "[佔位] 類別三", "其他"];
export const STATUSES = ["new", "doing", "replied"];
const LIMITS = { name: 40, company: 80, email: 120, phone: 30, category: 20, qty: 20, message: 2000 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const SCHEMA = `CREATE TABLE IF NOT EXISTS inquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at INTEGER NOT NULL,
  name TEXT NOT NULL, company TEXT, email TEXT NOT NULL, phone TEXT,
  category TEXT NOT NULL, qty TEXT, message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new'
)`;

async function readBody(request) {
  const type = request.headers.get("Content-Type") || "";
  if (type.includes("application/json")) return await request.json();
  const f = await request.formData();
  return Object.fromEntries([...f.entries()].map(([k, v]) => [k, typeof v === "string" ? v : ""]));
}

// 回傳 { data } 或 { errors: [欄位...] }
export function validate(raw) {
  const d = {}, errors = [];
  for (const k of Object.keys(LIMITS)) d[k] = String(raw?.[k] ?? "").trim();
  for (const [k, max] of Object.entries(LIMITS)) if (d[k].length > max) errors.push(k);
  if (!d.name) errors.push("name");
  if (!EMAIL.test(d.email)) errors.push("email");
  if (!CATEGORIES.includes(d.category)) errors.push("category");
  if (d.message.length < 5) errors.push("message");
  return errors.length ? { errors: [...new Set(errors)] } : { data: d };
}

const wantsHtml = (request) => !(request.headers.get("Content-Type") || "").includes("application/json");
const back = (url, q) => new Response(null, { status: 303, headers: { Location: `/contact.html?${q}#form`, "Cache-Control": "no-store" } });

export async function handleInquiry({ request, env }, opts = {}) {
  const now = opts.now ?? Date.now(), url = new URL(request.url), html = wantsHtml(request);
  if (request.method !== "POST") return json({ error: "method" }, 405);
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return json({ error: "origin" }, 403);
  if (!env.DB) return html ? back(url, "err=closed") : json({ error: "not-configured" }, 503);
  let raw;
  try { raw = await readBody(request); } catch { return html ? back(url, "err=bad") : json({ error: "bad-request" }, 400); }
  if (raw?.website) return html ? back(url, "sent=1") : json({ ok: true }); // 機器人填了隱藏欄位：假裝成功，不存
  const v = validate(raw);
  if (v.errors) return html ? back(url, "err=" + v.errors.join(",")) : json({ error: "invalid", fields: v.errors }, 400);
  const d = v.data;
  await env.DB.prepare(SCHEMA).run();
  const recent = await env.DB.prepare("SELECT COUNT(*) AS n FROM inquiries WHERE email = ?1 AND created_at > ?2").bind(d.email, now - 60_000).first();
  if (recent && recent.n > 0) return html ? back(url, "err=wait") : json({ error: "too-fast" }, 429);
  await env.DB.prepare("INSERT INTO inquiries (created_at, name, company, email, phone, category, qty, message, status) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 'new')")
    .bind(now, d.name, d.company, d.email, d.phone, d.category, d.qty, d.message).run();
  return html ? back(url, "sent=1") : json({ ok: true }, 201);
}

// 後台：GET 看最近 200 筆；POST {id, status} 改狀態。前面已經過 _middleware（Access＋密碼），這裡再驗一次 Access。
export async function handleAdminInquiries({ request, env }, opts = {}) {
  if (!env.DB) return json({ error: "not-configured" }, 503);
  const g = await guard({ request, env }, opts);
  if (g.response) return g.response;
  await env.DB.prepare(SCHEMA).run();
  if (request.method === "GET") {
    const r = await env.DB.prepare("SELECT id, created_at, name, company, email, phone, category, qty, message, status FROM inquiries ORDER BY id DESC LIMIT 200").all();
    return json({ items: r.results || [] });
  }
  if (request.method === "POST") {
    if (request.headers.get("X-App") !== "1") return json({ error: "forbidden" }, 403);
    let b; try { b = await request.json(); } catch { return json({ error: "bad-request" }, 400); }
    const id = Number(b?.id);
    if (!Number.isInteger(id) || id < 1 || !STATUSES.includes(b?.status)) return json({ error: "invalid" }, 400);
    await env.DB.prepare("UPDATE inquiries SET status = ?1 WHERE id = ?2").bind(b.status, id).run();
    return json({ ok: true });
  }
  return json({ error: "method" }, 405);
}
