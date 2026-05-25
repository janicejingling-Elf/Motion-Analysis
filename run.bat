@echo off
setlocal

cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is not installed or not available in PATH.
  echo Please install Node.js first: https://nodejs.org/
  pause
  exit /b 1
)

where npm.cmd >nul 2>nul
if errorlevel 1 (
  echo [ERROR] npm is not installed or not available in PATH.
  echo Please reinstall Node.js with npm included.
  pause
  exit /b 1
)

if not exist ".env.local" (
  if exist ".env.example" (
    copy ".env.example" ".env.local" >nul
    echo Created .env.local from .env.example.
    echo Please edit .env.local and set your GEMINI_API_KEY if you want real AI responses.
  )
)

if not exist "node_modules" (
  echo Installing dependencies...
  npm.cmd install
  if errorlevel 1 (
    echo [ERROR] npm install failed.
    pause
    exit /b 1
  )
)

echo Starting app...
echo The browser will open http://localhost:3000 after the server starts.
start "" cmd /c "timeout /t 4 /nobreak >nul && start "" http://localhost:3000"
npm.cmd run dev

pause
