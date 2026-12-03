# 更新／退回共用函式（deploy.ps1、rollback.ps1 會載入這個檔）
$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch {}

$RepoDir = Split-Path -Parent $PSScriptRoot
# 網站名稱和代號（site.json）：伺服器回應裡的 server 欄位、排程名稱用
$Site = Get-Content (Join-Path $RepoDir 'site.json') -Raw -Encoding UTF8 | ConvertFrom-Json

# 讀 config.production.json，再疊上那個資料夾的 config.local.json（這台伺服器專用，更新不會覆蓋）
function Read-Json($f) { if (Test-Path $f) { Get-Content $f -Raw -Encoding UTF8 | ConvertFrom-Json } else { $null } }
function Get-ServerCfg($dir) {
  $c = Read-Json (Join-Path $dir 'config.production.json'); if (-not $c) { $c = [pscustomobject]@{} }
  $l = Read-Json (Join-Path $dir 'config.local.json')
  if ($l) { foreach ($p in $l.PSObject.Properties) { $c | Add-Member -NotePropertyName $p.Name -NotePropertyValue $p.Value -Force } }
  return $c
}
function Resolve-In($dir, $p) { if ([IO.Path]::IsPathRooted($p)) { [IO.Path]::GetFullPath($p) } else { [IO.Path]::GetFullPath((Join-Path $dir $p)) } }

# 正式資料夾：-Target 參數（呼叫的腳本傳進來）＞ 環境變數 APP_DEPLOY_DIR ＞ 這份程式的設定（deployDir）
$RepoCfg = Get-ServerCfg $RepoDir
$DeployDir = if ($Target) { [IO.Path]::GetFullPath($Target) } elseif ($env:APP_DEPLOY_DIR) { [IO.Path]::GetFullPath($env:APP_DEPLOY_DIR) } else { Resolve-In $RepoDir $RepoCfg.deployDir }
# 埠號、資料夾、憑證以「正式資料夾裡現在的設定」為準
$ProdCfg = Get-ServerCfg $DeployDir
if (-not $ProdCfg.PSObject.Properties['port']) { $ProdCfg = $RepoCfg }
$ProdPort = if ($ProdCfg.port) { [int]$ProdCfg.port } else { 8080 }
$ReleasesDir = Join-Path $DeployDir 'releases'
$KeepReleases = 10
# 開機自動啟動用的工作排程名稱（install-autostart.bat 建立）
$TaskName = $Site.name

# 會被更新的程式檔（資料 data、寄信設定 mail.json、憑證 certs、這台伺服器的 config.local.json 不在裡面，永遠不會被覆蓋）
$CodeFiles = @('server.js', 'perm.js', 'config.js', 'site.json', 'start.bat', 'rollback.bat', 'config.production.json', 'config.local.example.json', 'mail.example.json', 'README.md')
$CodeDirs = @('public', 'scripts')

function Say($msg, $color = 'Gray') { Write-Host $msg -ForegroundColor $color }

# 把一份程式（資料夾 A）複製到資料夾 B；public 用鏡像（B 裡多出來的舊檔會刪掉）
function Copy-Code($from, $to) {
  New-Item -ItemType Directory -Force $to | Out-Null
  foreach ($f in $CodeFiles) { $s = Join-Path $from $f; if (Test-Path $s) { Copy-Item $s (Join-Path $to $f) -Force } }
  foreach ($d in $CodeDirs) {
    $s = Join-Path $from $d
    if (Test-Path $s) {
      robocopy $s (Join-Path $to $d) /MIR /NJH /NJS /NFL /NDL /NP | Out-Null
      if ($LASTEXITCODE -ge 8) { throw "複製 $d 失敗（robocopy 代碼 $LASTEXITCODE）" }
    }
  }
}

# 正式資料庫拍一份快照（唯讀複製，伺服器開著也安全）
function Save-DbSnapshot($toDir) {
  $db = Join-Path (Resolve-In $DeployDir ($(if ($ProdCfg.dataDir) { $ProdCfg.dataDir } else { 'data' }))) 'app.db'
  if (-not (Test-Path $db)) { return }
  $out = Join-Path $toDir 'app.db'
  & node --no-warnings (Join-Path $PSScriptRoot 'db-snapshot.js') $db $out
  if ($LASTEXITCODE -ne 0) { throw '資料庫快照失敗' }
}

function Get-ProdServer {
  $c = Get-NetTCPConnection -LocalPort $ProdPort -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($c) { Get-CimInstance Win32_Process -Filter "ProcessId=$($c.OwningProcess)" } else { $null }
}

# 之前啟動失敗、停在錯誤訊息的 start.bat 視窗也一併關掉
function Close-StaleWindows {
  $bat = (Join-Path $DeployDir 'start.bat').ToLower()
  Get-CimInstance Win32_Process -Filter "Name='cmd.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.ToLower().Contains($bat) } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
}

# 連「這台電腦自己」的 https 時不檢查憑證（沒裝根憑證也能更新）；連別的網址照常檢查
function Enable-LocalTls {
  if (-not ('AppLocalCheck' -as [type])) {
    Add-Type @'
public static class AppLocalCheck {
public static void Enable() {
  System.Net.ServicePointManager.SecurityProtocol = System.Net.SecurityProtocolType.Tls12;
  System.Net.ServicePointManager.ServerCertificateValidationCallback = delegate (object s, System.Security.Cryptography.X509Certificates.X509Certificate c, System.Security.Cryptography.X509Certificates.X509Chain ch, System.Net.Security.SslPolicyErrors e) {
    var r = s as System.Net.HttpWebRequest;
    return e == System.Net.Security.SslPolicyErrors.None || (r != null && r.RequestUri.IsLoopback);
  };
}
}
'@
  }
  [AppLocalCheck]::Enable()
}

# 關伺服器前通知所有開著的畫面「網站更新中，請稍後…」（舊版伺服器沒有這個功能，失敗就略過）
function Send-Maint {
  try {
    $tok = Join-Path (Resolve-In $DeployDir ($(if ($ProdCfg.dataDir) { $ProdCfg.dataDir } else { 'data' }))) '.maint-token'
    if (-not (Test-Path $tok)) { return }
    $cfg = Get-ServerCfg $DeployDir
    $scheme = if ($cfg.tls -and ($cfg.tls.cert -or $cfg.tls.pfx)) { 'https' } else { 'http' }
    if ($scheme -eq 'https') { Enable-LocalTls }
    $r = Invoke-WebRequest -UseBasicParsing -Method Post "${scheme}://localhost:$ProdPort/api/maint" -Headers @{ 'X-App' = '1'; 'X-Maint-Token' = (Get-Content $tok -Raw).Trim() } -TimeoutSec 3
    $n = ($r.Content | ConvertFrom-Json).clients
    if ($n) { Say "  已通知 $n 個開著的畫面：網站更新中，請稍後…" }
    Start-Sleep -Milliseconds 1500
  } catch {}
}

# 程式資料夾的 release-notes.txt（一行一項，不進 Git）：印出來提醒要公告的內容，並收進這次的備份資料夾
function Send-ReleaseNotes([string]$From, [string]$KeepIn) {
  $f = Join-Path $From 'release-notes.txt'
  if (-not (Test-Path $f)) { return }
  $items = @(Get-Content $f -Encoding UTF8 | ForEach-Object { $_.Trim() } | Where-Object { $_ -and -not $_.StartsWith('#') })
  if (-not $items.Count) { return }
  Say '  這次要公告的更新內容：'; $items | ForEach-Object { Say "    - $_" }
  if ($KeepIn -and (Test-Path $KeepIn)) { Move-Item $f (Join-Path $KeepIn 'release-notes.txt') -Force }
}

function Stop-ProdServer {
  # 開機自動啟動的排程先停掉，不然它會在更新中途自己把伺服器又開起來
  $task = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
  # 只停「這個正式資料夾」的排程（用 -Target 更新別的資料夾時，不會動到這台電腦原本的正式版）
  if ($task -and $task.State -eq 'Running' -and $task.Actions[0].WorkingDirectory -and ([IO.Path]::GetFullPath($task.Actions[0].WorkingDirectory) -eq $DeployDir)) { Stop-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue }
  $p = Get-ProdServer
  if ($p) { Send-Maint }
  if (-not $p) { Close-StaleWindows; Say '  （正式伺服器原本沒有在執行）'; return }
  $parent = Get-CimInstance Win32_Process -Filter "ProcessId=$($p.ParentProcessId)" -ErrorAction SilentlyContinue
  Stop-Process -Id $p.ProcessId -Force
  if ($parent -and $parent.Name -eq 'cmd.exe') { Stop-Process -Id $parent.ProcessId -Force -ErrorAction SilentlyContinue }
  for ($i = 0; $i -lt 20 -and (Get-ProdServer); $i++) { Start-Sleep -Milliseconds 300 }
  Close-StaleWindows
}

# 用 start.bat 開一個新視窗啟動，等它回應；回傳 $true／$false
function Start-ProdServer {
  $task = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
  if ($task -and $task.Actions[0].WorkingDirectory -and ([IO.Path]::GetFullPath($task.Actions[0].WorkingDirectory) -eq $DeployDir)) {
    # 這台伺服器設定了開機自動啟動（背景執行，沒有視窗）：用同一個排程重開
    Start-ScheduledTask -TaskName $TaskName
  } else {
    # 透過 Windows 管理服務開一個獨立的視窗：關掉執行 deploy/rollback 的視窗（或工具）時，正式伺服器不會跟著被關掉
    $bat = Join-Path $DeployDir 'start.bat'
    $r = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{
      CommandLine = "cmd.exe /c start `"$($Site.name)`" /D `"$DeployDir`" `"$bat`""; CurrentDirectory = $DeployDir }
    if ($r.ReturnValue -ne 0) { Start-Process -FilePath $bat -WorkingDirectory $DeployDir }   # 萬一失敗，改用原本的方式
  }
  # http 或 https 看「正式資料夾裡現在的設定檔」：退回舊版時，舊版可能還是 http
  $cfg = Get-ServerCfg $DeployDir
  $scheme = if ($cfg.tls -and ($cfg.tls.cert -or $cfg.tls.pfx)) { 'https' } else { 'http' }
  # 這裡只確認伺服器有沒有開起來：連「這台電腦自己」時不檢查憑證（沒裝根憑證也能更新）；連別的網址照常檢查
  if ($scheme -eq 'https') {
    Enable-LocalTls
  }
  for ($i = 0; $i -lt 30; $i++) {
    Start-Sleep -Seconds 1
    try {
      $r = Invoke-WebRequest -UseBasicParsing "${scheme}://localhost:$ProdPort/api/me" -TimeoutSec 3
      if ($r.Content -match ('"server":"' + $Site.short + '"') -and $r.Content -notmatch '"env":"test"') { return $true }
    } catch {}
  }
  return $false
}

function Get-Releases { if (Test-Path $ReleasesDir) { Get-ChildItem $ReleasesDir -Directory | Sort-Object Name -Descending } else { @() } }
