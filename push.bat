@echo off
echo.
echo ====================================================
echo   HAWK TALK SOLUTIONS - ONE-CLICK PUSH TO GITHUB
echo ====================================================
echo.

:: Build the CSS stylesheet first to ensure styles are updated
echo 1. Recompiling Tailwind CSS styles...
call npm run build:css

echo.
echo 2. Staging all changes for Git...
git add .

echo.
echo 3. Creating commit message...
git commit -m "Auto-commit: website update"

echo.
echo 4. Pushing code to GitHub...
git push origin main

echo.
echo ====================================================
echo   Sync Complete!
echo ====================================================
echo.
pause
