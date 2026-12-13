@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ============================================
echo   推送助农商城代码到 GitHub
echo   仓库: https://github.com/09cyc/helping-farm
echo ============================================
echo.
echo [1/3] 检查远程地址...
git remote -v
echo.
echo [2/3] 开始推送(首次会弹出 GitHub 登录窗口)...
echo       如果弹出登录框,请用浏览器授权或输入账号密码
echo       若要求 Personal Access Token,请粘贴 ghp_ 开头的那串
echo.
git push -u origin main
echo.
if %errorlevel%==0 (
  echo [3/3] 推送成功!
  echo 你的仓库地址: https://github.com/09cyc/helping-farm
) else (
  echo [失败] 推送未成功,请把上面的红色报错截图发给助手。
)
echo.
pause
