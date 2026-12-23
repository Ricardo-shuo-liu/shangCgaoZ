@echo off
cd /d "%~dp0"
if not exist "client\index.html" goto nofile
echo 正在以离线方式打开新版前端 client\index.html ...
start "" "client\index.html"
goto end
:nofile
echo 未找到 client\index.html
pause
:end
