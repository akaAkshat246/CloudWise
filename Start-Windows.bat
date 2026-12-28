@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js 24 first. & pause & exit /b)
if not exist node_modules call npm ci
if errorlevel 1 (pause & exit /b)
start "CloudWise API" cmd /k npm start
call npm run dev -- --open
pause
