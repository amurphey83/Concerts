@echo off
cd /d "%~dp0"
echo.
echo  Concert Cost Tracker - starting local server...
echo.

REM Stop anything stuck on port 3000 (common cause of Internal Server Error)
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000" ^| findstr "LISTENING"') do (
  echo  Stopping old process on port 3000 (PID %%a)...
  taskkill /PID %%a /F >nul 2>&1
)

timeout /t 2 /nobreak >nul

echo  When you see "Ready", open:  http://localhost:3000
echo  Press Ctrl+C to stop.
echo.
call npm.cmd run dev
pause
