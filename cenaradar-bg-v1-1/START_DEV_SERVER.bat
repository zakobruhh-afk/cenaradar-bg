@echo off
title CenaRadar BG v1.1 - Dev Server
cd /d %~dp0
echo Installing dependencies if needed...
call npm install
echo.
echo Starting development server...
call npm run dev
pause
