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
rem Changes made in the online admin panel always win for data/catalog.json
git config merge.keeptheirs.driver "cp -f %%B %%A"
git add -A
git commit -m "Update SASUZ website (%date% %time:~0,5%)" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" -m "Claude-Session: https://claude.ai/code/session_0184fsEdXTLyFL3WLGgiWT7X"
git branch -M main
git remote remove origin >nul 2>nul
git remote add origin https://github.com/prathameshgore18-cpu/Susuz-Soap-Website.git
echo.
echo  Getting the latest changes made from the admin panel...
git pull origin main --no-rebase --no-edit
if errorlevel 1 (
  echo.
  echo  Could not merge the latest online changes automatically.
  echo  Nothing was uploaded. Ask for help before trying again.
  pause
  exit /b 1
)
echo.
echo  Uploading... if a GitHub sign-in window opens, sign in and allow access.
git push -u origin main
if errorlevel 1 (
  echo.
  echo  Push failed. Check you are signed in to the GitHub account that owns the repo.
) else (
  echo.
  echo  Done! View it at https://github.com/prathameshgore18-cpu/Susuz-Soap-Website
  echo  Vercel will update the live website in about 1-2 minutes.
)
pause
