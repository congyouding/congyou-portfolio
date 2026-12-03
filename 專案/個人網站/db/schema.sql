-- 履歷下載計數（Cloudflare D1：portfolio-stats，綁定名稱 DB，只綁正式環境）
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
