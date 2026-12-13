@echo off
cd /d "%~dp0"
echo ============================================
echo   Push farm mall code to GitHub
echo   Repo: https://github.com/09cyc/helping-farm
echo ============================================
echo.
echo [1/3] Remote address:
git remote -v
echo.
echo [2/3] Pushing (first time will pop up GitHub login)...
echo       If a login window appears, authorize with browser.
echo       If it asks for token, paste the ghp_ string.
echo.
git push -u origin main
echo.
if %errorlevel%==0 (
  echo [3/3] SUCCESS! Repo: https://github.com/09cyc/helping-farm
) else (
  echo [FAILED] Please screenshot the red error above and send it.
)
echo.
pause
