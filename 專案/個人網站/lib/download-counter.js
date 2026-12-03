// Résumé download counter (Cloudflare Pages Function + D1).
// Stores only: day (Taiwan time), file name, count. No IP, no cookie, no user agent.

export const TRACKED = new Set(["resume.pdf", "resume-en.pdf"]);

// Crawlers and link previews (LINE, Facebook, Slack…) are not people downloading the résumé.
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|linkexpanding|curl|wget|python|headless/i;

export function shouldCount(request) {
  if (request.method !== "GET") return false;
  // PDF viewers fetch the rest of the file in pieces (Range requests): count only the first piece.
  const range = request.headers.get("Range");
  if (range && !/^bytes=0-/.test(range)) return false;
  return !BOT.test(request.headers.get("User-Agent") || "");
}

export function taiwanDay(now = Date.now()) {
  return new Date(now + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

export const UPSERT =
  "INSERT INTO downloads (day, file, count) VALUES (?1, ?2, 1) " +
  "ON CONFLICT (day, file) DO UPDATE SET count = count + 1";

export async function countDownload({ request, env, params, next, waitUntil }) {
  const response = await next();
  const file = params.file;
  if (env.DB && TRACKED.has(file) && response.ok && shouldCount(request)) {
    // Write after the response is sent, and never let a database error break the download.
    waitUntil(env.DB.prepare(UPSERT).bind(taiwanDay(), file).run().catch(() => {}));
  }
  return response;
}
