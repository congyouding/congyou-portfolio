@echo off
rem Website (PRODUCTION) server. APP_ENV=production
cd /d "%~dp0"
title Website (PRODUCTION)
where node >nul 2>nul
if errorlevel 1 goto nonode
chcp 65001 >nul
set APP_ENV=production
node --no-warnings server.js
pause
exit /b
:nonode
echo Node.js was not found. Please install the LTS version from https://nodejs.org
pause
exit /b 1
