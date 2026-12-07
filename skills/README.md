# 技能（主檔）

丁琮祐自建的 Claude 技能，依分類放在這裡。每個技能一個資料夾，內含 `SKILL.md`（觸發條件與流程）與需要的範本、腳本。使用時把技能資料夾複製到 `.claude/skills/` 即可被 Claude 載入。

## 分類

| 資料夾 | 分類 | 技能 | 說明 |
|---|---|---|---|
| `流程/` | 總技能 | flow-site、flow-brand-sync | 只排順序與確認點，串起其他技能；做法不寫在這裡。 |
| `簡報/` | 簡報 | slide-deck-builder、personal-ppt | 通用簡報流程（每次開工前先向使用者要公版簡報）；personal-ppt 是丁琮祐個人風格範本，含 pptx 範本與組檔腳本。 |
| `網頁/` | 網頁 | company-site-builder、personal-site-builder、web-design-review、ui-motion-craft | 公司網站與個人網站的架設、檢查、動效；開工前先要公司設計規範或個人風格。 |
| `品牌與吉祥物/` | 品牌與吉祥物 | personal-brand、mascot-design-branding、mascot-3d-assets、mascot-video-voiceover | personal-brand 是丁琮祐的個人品牌規格（8 色定稿、字型、LOGO、用語）；mascot 系列開工前先問品牌 LOGO、品牌色與角色規範。 |
| `工具與自動化/` | 工具與自動化 | tech-news、screenshot-redact | 個人工具，不涉及公司格式。 |
| `履歷/` | 履歷 | resume-designer | 個人履歷（A4 單頁、簡約）；開工前先問要沿用個人風格、選配色還是公司設計系統。 |

## 規則

- **通用技能不寫任何公司的格式**（顏色、字型、LOGO、範本、報告人）。需要時，每次開工前向使用者要。
- 公司專屬的技能不放在這個公開版。
- 技能名稱在所有分類中不能重複（同步腳本會檢查）。
- 新增分類：在 `skills/` 底下開新資料夾，技能放進去，執行同步腳本。
