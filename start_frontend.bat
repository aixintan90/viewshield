@echo off
setlocal
cd /d "%~dp0\frontend"

if not exist ".env" if exist ".env.example" copy ".env.example" ".env" >nul

call npm install
if errorlevel 1 (
  echo.
  echo [ERROR] npm install failed.
  pause
  exit /b 1
)

echo [INFO] Frontend starting at http://127.0.0.1:5173
call npm run dev -- --host 127.0.0.1 --port 5173
