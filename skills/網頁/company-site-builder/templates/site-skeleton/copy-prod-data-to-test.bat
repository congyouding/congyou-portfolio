@echo off
rem Copy the real (production) data into data-test for the test server. Production data is only read, never changed.
cd /d "%~dp0"
chcp 65001 >nul
node --no-warnings scripts\copy-prod-data.js
pause
