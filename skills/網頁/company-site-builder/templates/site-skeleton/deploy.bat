@echo off
rem Update the production server with the current (committed) version. Backs up the old version first.
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\deploy.ps1" %*
pause
