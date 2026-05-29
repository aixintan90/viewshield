@echo off
setlocal
cd /d "%~dp0"

if not exist ".venv" (
  py -m venv .venv
)

call .venv\Scripts\activate
python -m pip install --upgrade pip
pip install --only-binary=:all: -r backend\requirements.txt
if errorlevel 1 (
  echo.
  echo [ERROR] Core dependencies install failed.
  pause
  exit /b 1
)

if not exist backend\.env if exist backend\.env.example copy backend\.env.example backend\.env >nul

echo.
echo [INFO] Backend starting at http://127.0.0.1:8010
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8010 --reload
