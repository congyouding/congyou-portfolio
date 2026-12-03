# 把正式伺服器的程式換回之前的版本（資料不會被改，只換程式）
#   不加參數：列出備份，換回最近一次更新前的版本
#   -Release 20261027-101500：換回指定的那一份
#   -Yes：不再詢問直接退回
#   -Target <資料夾>：指定正式資料夾（在伺服器的正式資料夾裡執行時不用加，會用 config.local.json 的 deployDir）
param([string]$Release = '', [switch]$Yes, [string]$Target = '')
. (Join-Path $PSScriptRoot 'common.ps1')

Say "`n=== 退回 $($Site.name) 正式伺服器 ===" Cyan
$list = @(Get-Releases)
if (-not $list.Count) { Say '還沒有任何備份（要先用 deploy.bat 更新過，才會有可以退回的版本）。' Yellow; exit 1 }
Say '可以退回的版本（最新的在最上面）：'
foreach ($r in $list) {
  $v = if (Test-Path (Join-Path $r.FullName 'VERSION.txt')) { (Get-Content (Join-Path $r.FullName 'VERSION.txt') -Encoding UTF8 | Select-Object -First 1) } else { '' }
  Say "  $($r.Name)   $v"
}
$pick = if ($Release) { $list | Where-Object Name -eq $Release } else { $list[0] }
if (-not $pick) { Say "找不到備份 $Release" Red; exit 1 }

$cur = if (Test-Path (Join-Path $DeployDir 'VERSION.txt')) { (Get-Content (Join-Path $DeployDir 'VERSION.txt') -Encoding UTF8 | Select-Object -First 1) } else { '（不明）' }
Say "`n目前的版本：$cur"
Say "要換回：$($pick.Name)（這是那次更新「之前」的版本）"
$ans = if ($Yes) { 'Y' } else { Read-Host '確定要退回嗎？輸入 Y 後按 Enter' }
if ($ans -notmatch '^[Yy]') { Say '已取消，沒有任何改變。'; exit 0 }

# 退回前也把現在的版本存一份，萬一要再換回來
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$keep = Join-Path $ReleasesDir "$stamp-before-rollback"
Copy-Code $DeployDir $keep
if (Test-Path (Join-Path $DeployDir 'VERSION.txt')) { Copy-Item (Join-Path $DeployDir 'VERSION.txt') (Join-Path $keep 'VERSION.txt') }
Save-DbSnapshot $keep

Stop-ProdServer
Copy-Code $pick.FullName $DeployDir
if (Test-Path (Join-Path $pick.FullName 'VERSION.txt')) { Copy-Item (Join-Path $pick.FullName 'VERSION.txt') (Join-Path $DeployDir 'VERSION.txt') -Force }
if (Start-ProdServer) {
  Say "`n✓ 已退回到 $($pick.Name) 的版本，正式伺服器正常運作。" Green
  Say "  退回前的版本存在 releases\$stamp-before-rollback。資料沒有被改動。`n"
} else {
  Say "`n✕ 退回後伺服器沒有正常啟動，請打開 $DeployDir 雙擊 start.bat 看錯誤訊息。" Red; exit 1
}
