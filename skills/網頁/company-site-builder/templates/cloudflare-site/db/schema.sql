-- 模組一：檔案下載計數（Cloudflare D1：portfolio-stats，綁定名稱 DB，只綁正式環境）。用不到就刪這段
-- 只存日期（台灣時間）、檔名、次數；不存 IP、cookie、瀏覽器資訊。
CREATE TABLE IF NOT EXISTS downloads (
  day   TEXT    NOT NULL,            -- 2026-12-03
  file  TEXT    NOT NULL,            -- resume.pdf / resume-en.pdf
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, file)
);

-- 查詢範例：
-- 各檔案總數：SELECT file, SUM(count) AS total FROM downloads GROUP BY file;
-- 最近 30 天每日：SELECT day, file, count FROM downloads WHERE day >= date('now', '+8 hours', '-30 days') ORDER BY day DESC;

-- 模組二：詢價表單（lib/inquiry.js 也會自動建表）。不存 IP。status：new 新詢價／doing 處理中／replied 已回覆
CREATE TABLE IF NOT EXISTS inquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at INTEGER NOT NULL,
  name TEXT NOT NULL, company TEXT, email TEXT NOT NULL, phone TEXT,
  category TEXT NOT NULL, qty TEXT, message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new'
);
