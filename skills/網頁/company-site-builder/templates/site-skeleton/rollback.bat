@echo off
rem Put the production server back to the version before the last update. Data is not changed.
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\rollback.ps1" %*
pause
