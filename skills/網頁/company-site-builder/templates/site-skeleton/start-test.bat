@echo off
rem Website (TEST) server. APP_ENV=test
cd /d "%~dp0"
title Website (TEST)
where node >nul 2>nul
if errorlevel 1 goto nonode
chcp 65001 >nul
set APP_ENV=test
node --no-warnings server.js
pause
exit /b
:nonode
echo Node.js was not found. Please install the LTS version from https://nodejs.org
pause
exit /b 1
