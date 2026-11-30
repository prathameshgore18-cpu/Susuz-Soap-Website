@echo off
title Push SASUZ website to GitHub
cd /d "%~dp0"
echo.
echo  Pushing this project to:
echo  https://github.com/prathameshgore18-cpu/Susuz-Soap-Website
echo.
where git >nul 2>nul
if errorlevel 1 (
  echo  Git is NOT installed. Opening the download page - install it,
  echo  then double-click this file again.
  start "" "https://git-scm.com/download/win"
  pause
  exit /b 1
)
if not exist ".git" git init
git config user.name >nul 2>nul || git config user.name "Prathamesh Gore"
git config user.email >nul 2>nul || git config user.email "prathameshgore18-cpu@users.noreply.github.com"
git add -A
git commit -m "SASUZ website: Next.js store with WhatsApp ordering and combo offers" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" -m "Claude-Session: https://claude.ai/code/session_0184fsEdXTLyFL3WLGgiWT7X"
git branch -M main
git remote remove origin >nul 2>nul
git remote add origin https://github.com/prathameshgore18-cpu/Susuz-Soap-Website.git
echo.
echo  Uploading... if a GitHub sign-in window opens, sign in and allow access.
git push -u origin main
if errorlevel 1 (
  echo.
  echo  The repository already has files. Merging them with this project...
  git pull origin main --allow-unrelated-histories --no-edit -X ours
  git push -u origin main
)
if errorlevel 1 (
  echo.
  echo  Push failed. Check you are signed in to the GitHub account that owns the repo.
) else (
  echo.
  echo  Done! View it at https://github.com/prathameshgore18-cpu/Susuz-Soap-Website
)
pause
