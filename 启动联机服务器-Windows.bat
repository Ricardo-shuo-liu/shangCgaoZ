@echo off
setlocal
cd /d "%~dp0server"
if exist campus_server.exe goto run
echo 未找到 campus_server.exe，正在尝试用 g++ 编译 C++17 后端...
g++ -O2 -std=c++17 -D_WIN32_WINNT=0x0601 -Isrc -o campus_server.exe src\main.cpp src\json\Json.cpp src\http\Http.cpp src\game\Config.cpp src\game\Destruction.cpp src\game\Chat.cpp src\game\Battle.cpp src\game\GameServer.cpp src\game\WorldEntities.cpp -lws2_32 -lm
if errorlevel 1 goto fail
:run
rem 先结束可能残留的旧服务进程，避免旧进程占住 8080 导致页面仍是旧版本
taskkill /F /IM campus_server.exe >nul 2>&1
title 商城高中·圆梦楼 联机/对战服务 - http://localhost:8080/
echo 正在启动服务：http://localhost:8080/   关闭本窗口即停止服务
if not defined CAMPUS_NO_BROWSER start "" /b cmd /c "ping -n 3 127.0.0.1 >nul & start http://localhost:8080/"
campus_server.exe --port 8080 --web "..\client" --shared "..\shared"
goto end
:fail
echo.
echo 编译失败：请安装 MinGW-w64 g++ 并加入 PATH，或改用 Docker 部署，详见 联机部署说明.md。
:end
pause
