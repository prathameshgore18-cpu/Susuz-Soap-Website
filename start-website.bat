@echo off
title SASUZ website (Next.js)
cd /d "%~dp0"
echo.
echo  ==============================================
echo     SASUZ website - starting (Next.js)
echo  ==============================================
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo  Node.js is NOT installed on this computer.
  echo  Opening the Node.js download page - install the "LTS" version,
  echo  then double-click this file again.
  echo.
  start "" "https://nodejs.org/en/download"
  pause
  exit /b 1
)
for /f "delims=" %%v in ('node -v') do echo  Node.js version: %%v
echo.
if not exist "node_modules\next" (
  echo  Installing packages - first time only, takes 1-3 minutes...
  call npm install
  if errorlevel 1 (
    echo.
    echo  npm install failed. Check your internet connection and try again.
    pause
    exit /b 1
  )
)
echo.
echo  Starting the website at http://localhost:3000
echo  Keep this window open while you use the site. Close it to stop.
echo.
start "" cmd /c "timeout /t 8 >nul & start http://localhost:3000"
call npm run dev
pause
