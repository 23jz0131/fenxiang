@echo off
title 跨网络访问配置工具
echo ========================================
echo 张凱添毕业设计 - 跨网络访问配置
echo ========================================
echo.

:menu
echo 请选择配置方案：
echo 1. ngrok公网隧道（推荐）
echo 2. MyDDNS动态域名（需路由器配置）
echo 3. 云服务器部署（最稳定）
echo 4. 退出
echo.
set /p choice=请输入选项 (1-4): 

if "%choice%"=="1" goto ngrok_setup
if "%choice%"=="2" goto myddns_setup
if "%choice%"=="3" goto cloud_setup
if "%choice%"=="4" goto exit
echo 无效选项，请重新选择
goto menu

:ngrok_setup
echo.
echo 正在配置ngrok公网访问...
echo.

REM 停止现有ngrok进程
taskkill /f /im ngrok.exe >nul 2>&1

REM 启动后端隧道
start "Ngrok Backend" cmd /k "ngrok http 9090 --region=us"
timeout /t 3 /nobreak >nul

REM 启动前端隧道
start "Ngrok Frontend" cmd /k "ngrok http 3000 --region=us --pooling-enabled"

echo.
echo ngrok隧道已启动！
echo 请访问 http://localhost:4040 查看公网地址
echo.
echo 分享给朋友的地址将在ngrok仪表板中显示
echo.
pause
goto menu

:myddns_setup
echo.
echo MyDDNS配置需要：
echo 1. 路由器端口转发设置
echo 2. MyDDNS账户配置
echo 3. 等待DNS生效
echo.
echo 详细步骤请参考 MYDDNS_ROUTER_SETUP.md 文件
echo.
pause
goto menu

:cloud_setup
echo.
echo 云服务器部署方案：
echo.
echo 推荐平台：
echo - 阿里云ECS
echo - 腾讯云CVM  
echo - AWS EC2
echo - Azure Virtual Machines
echo.
echo 部署步骤：
echo 1. 购买云服务器实例
echo 2. 上传项目代码
echo 3. 配置运行环境
echo 4. 启动服务
echo 5. 配置安全组规则
echo.
echo 这是最稳定的公网访问方案
echo.
pause
goto menu

:exit
echo.
echo 感谢使用！
echo 学号：23jz0131
echo 邮箱：23jz0131@jec.ac.jp
echo.
exit