@echo off
setlocal
cd /d "%~dp0"

echo [INFO] Starting backend on 8010...
start "backend" cmd /k start_backend.bat

timeout /t 2 >nul

echo [INFO] Starting frontend...
start "frontend" cmd /k start_frontend.bat

echo.
echo [TIP] Open: http://127.0.0.1:5173
