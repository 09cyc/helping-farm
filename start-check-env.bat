@echo off
chcp 65001 >nul
title HelpingFarm 现场检查环境
set ROOT=D:\vue-work\big

echo ==== HelpingFarm 现场检查环境 ====
echo.

netstat -ano | findstr ":3306" >nul
if errorlevel 1 (
  echo [1/4] Starting MySQL...
  start "MySQL" "%ROOT%\tools\mysql-8.4.6-winx64\bin\mysqld.exe" --basedir=%ROOT%\tools\mysql-8.4.6-winx64 --datadir=%ROOT%\tools\mysql-8.4.6-winx64\data --port=3306 --bind-address=127.0.0.1 --console
  timeout /t 5 >nul
) else (
  echo [1/4] MySQL already running.
)

netstat -ano | findstr ":3000" >nul
if errorlevel 1 (
  echo [2/4] Starting Backend...
  cd /d "%ROOT%\server"
  start "Backend-3000" cmd /k npm start
) else (
  echo [2/4] Backend already running.
)

netstat -ano | findstr ":4173" >nul
if errorlevel 1 (
  echo [3/4] Starting Admin preview...
  cd /d "%ROOT%\admin"
  start "Admin-4173" cmd /k npm run preview
) else (
  echo [3/4] Admin already running.
)

netstat -ano | findstr ":5174" >nul
if errorlevel 1 (
  echo [4/4] Starting Mobile H5...
  start "H5-5174" cmd /k "python -m http.server 5174 --bind 127.0.0.1 --directory %ROOT%\mobile\dist\build\h5"
) else (
  echo [4/4] H5 already running.
)

echo.
echo Opening browser...
start "" http://127.0.0.1:4173/
start "" http://127.0.0.1:5174/
echo.
echo 环境就绪后，请不要关闭弹出的四个服务窗口。
echo.
pause
