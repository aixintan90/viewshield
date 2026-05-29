@echo off
setlocal
cd /d "%~dp0"

py -3.12 -c "import sys; print(sys.version)" >nul 2>nul
if errorlevel 1 (
  echo.
  echo [ERROR] Python 3.12 not found.
  echo [ACTION] Please install Python 3.12 (64-bit) first.
  echo          Download: https://www.python.org/downloads/release/python-31210/
  pause
  exit /b 1
)

if not exist ".venv312" (
  py -3.12 -m venv .venv312
)

call .venv312\Scripts\activate
python -m pip install --upgrade pip
pip install -r backend\requirements.txt
if errorlevel 1 (
  echo.
  echo [ERROR] Core dependencies install failed.
  pause
  exit /b 1
)

pip install -r backend\requirements-pdf.txt
if errorlevel 1 (
  echo.
  echo [ERROR] PDF dependencies install failed.
  pause
  exit /b 1
)

if not exist backend\.env if exist backend\.env.example copy backend\.env.example backend\.env >nul

echo.
echo [INFO] PDF mode enabled (Python 3.12 + PyMuPDF).
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
