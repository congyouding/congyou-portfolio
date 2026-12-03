# 把測試好的版本更新到正式伺服器
#   1. 檢查 Git：有還沒 commit 的修改就停下來（-Force 可以略過）
#   2. 正式伺服器目前的程式和資料庫快照存到 releases\<時間>（退回用）
#   3. 複製新程式（不會動到資料、mail.json、憑證）→ 重開正式伺服器
#   4. 新版開不起來就自動換回原本的版本
param([switch]$Force, [string]$Target = '')
. (Join-Path $PSScriptRoot 'common.ps1')

Say "`n=== 更新 $($Site.name) 正式伺服器 ===" Cyan
Say "程式來源：$RepoDir"
Say "正式伺服器：$DeployDir（port $ProdPort）"
if (-not (Test-Path $DeployDir)) { Say "找不到正式伺服器資料夾 $DeployDir，請檢查 config.production.json 的 deployDir" Red; exit 1 }

# 1. Git 狀態
Push-Location $RepoDir
$dirty = git status --porcelain
$commit = (git rev-parse --short HEAD).Trim()
$subject = (git log -1 --pretty=%s).Trim()
Pop-Location
if ($dirty -and -not $Force) {
  Say "`n還有沒 commit 的修改：" Yellow; $dirty | ForEach-Object { Say "  $_" Yellow }
  Say '請先 commit（這樣之後才能退回），或用 deploy.bat -Force 強制更新。' Yellow
  exit 1
}
Say "要更新的版本：$commit  $subject"

# PWA：網頁有改但 sw.js 的 VERSION 沒換，大家的瀏覽器不會提示重新整理
function Get-SwVersion($dir) {
  $f = Join-Path $dir 'public\sw.js'
  if ((Test-Path $f) -and ((Get-Content $f -Raw -Encoding UTF8) -match "VERSION = '([^']+)'")) { return $Matches[1] }
}
$newSw = Get-SwVersion $RepoDir; $oldSw = Get-SwVersion $DeployDir
if ($newSw -and $oldSw -and $newSw -eq $oldSw -and -not $Force) {
  $src = Join-Path $RepoDir 'public'; $dst = Join-Path $DeployDir 'public'
  $changed = @(Get-ChildItem $src -Recurse -File | Where-Object {
    $o = Join-Path $dst $_.FullName.Substring($src.Length)
    -not (Test-Path $o) -or (Get-FileHash $_.FullName).Hash -ne (Get-FileHash $o).Hash })
  if ($changed.Count) {
    Say "`n網頁檔案有修改，但 public\sw.js 的 VERSION 還是 '$newSw'：" Yellow
    $changed | Select-Object -First 5 | ForEach-Object { Say "  $($_.FullName.Substring($src.Length + 1))" Yellow }
    Say "請把 sw.js 的 VERSION 改成新的（例如 'v$([int]($newSw -replace '\D', '') + 1)'）並 commit，大家的畫面才會提示重新整理。" Yellow
    exit 1
  }
}

# https：設定檔填了憑證，正式資料夾裡卻沒有檔案，新版會開不起來，先停下來
#   新版的 config.production.json 疊上正式資料夾的 config.local.json，就是新版啟動時會用的設定
$tls = (Get-ServerCfg $RepoDir).tls
$local = Read-Json (Join-Path $DeployDir 'config.local.json')
if ($local -and $local.PSObject.Properties['tls']) { $tls = $local.tls }
foreach ($f in @($tls.cert, $tls.key, $tls.ca, $tls.pfx, $tls.passphraseFile) | Where-Object { $_ }) {
  $p = Resolve-In $DeployDir $f
  if (-not (Test-Path $p)) {
    Say "`n設定檔要用 https，但正式資料夾裡找不到 $p" Yellow
    Say '請把憑證檔放進正式資料夾的 certs（或改 config.local.json 的 tls），再執行一次。' Yellow
    exit 1
  }
}

# 2. 備份目前的正式版
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$rel = Join-Path $ReleasesDir $stamp
Say "`n[1/3] 備份目前的正式版 → releases\$stamp"
Copy-Code $DeployDir $rel
$oldVer = if (Test-Path (Join-Path $DeployDir 'VERSION.txt')) { Get-Content (Join-Path $DeployDir 'VERSION.txt') -Raw -Encoding UTF8 } else { '（舊版沒有版本紀錄）' }
Set-Content (Join-Path $rel 'VERSION.txt') $oldVer -Encoding UTF8
Save-DbSnapshot $rel
Get-Releases | Select-Object -Skip $KeepReleases | ForEach-Object { Remove-Item $_.FullName -Recurse -Force }

# 3. 換上新版並重開
Say '[2/3] 複製新版程式'
Copy-Code $RepoDir $DeployDir
Set-Content (Join-Path $DeployDir 'VERSION.txt') "$commit  $subject`r`n更新時間：$(Get-Date -Format 'yyyy/MM/dd HH:mm:ss')" -Encoding UTF8
Say '[3/3] 重新啟動正式伺服器（約 5 秒，大家的畫面會自動重新連線）'
Stop-ProdServer
if (Start-ProdServer) {
  Send-ReleaseNotes $RepoDir $rel
  Say "`n✓ 更新完成：$commit  $subject" Green
  Say "  如果有問題，雙擊 rollback.bat 就會換回更新前的版本（releases\$stamp）。`n"
  exit 0
}

# 4. 開不起來：自動退回
Say "`n✕ 新版沒有正常啟動，自動換回原本的版本…" Red
Stop-ProdServer
Copy-Code $rel $DeployDir
Copy-Item (Join-Path $rel 'VERSION.txt') (Join-Path $DeployDir 'VERSION.txt') -Force
if (Start-ProdServer) { Say '  已換回原本的版本，正式伺服器正常運作。請在測試版查看新版哪裡出錯。' Yellow }
else { Say "  原本的版本也開不起來，請打開 $DeployDir 雙擊 start.bat 看錯誤訊息。" Red }
exit 1
