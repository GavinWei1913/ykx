@echo off
echo ===================================
echo   AI生活助手 - 手机连接诊断工具
echo ===================================
echo.
echo [1/4] 检查 proxy 是否运行...
netstat -ano | findstr :3001 >nul 2>&1
if %errorlevel%==0 (
    echo   ✅ proxy 正在监听端口 3001
    netstat -ano | findstr :3001
) else (
    echo   ❌ 端口 3001 没有被占用，请运行: node server/proxy.js
)
echo.
echo [2/4] 获取本机所有 IP 地址...
echo.
ipconfig | findstr IPv4
echo.
echo [3/4] 检查防火墙规则...
netsh advfirewall firewall show rule name=all | findstr /i "3001" >nul 2>&1
if %errorlevel%==0 (
    echo   ✅ 防火墙已放行端口 3001
) else (
    echo   ⚠ 未找到端口 3001 的防火墙放行规则
    echo   建议: 关闭防火墙测试，或运行以下命令添加规则:
    echo     netsh advfirewall firewall add rule name="AI助手3001" dir=in action=allow protocol=TCP localport=3001
)
echo.
echo [4/4] 测试本地服务...
curl -s http://localhost:3001/api/health 2>nul
if %errorlevel%==0 (
    echo.
    echo   ✅ 本地服务正常
) else (
    echo.
    echo   ❌ 本地服务无响应
)
echo.
echo ===================================
echo 在手机上用浏览器访问上方的 IPv4 地址:3001/api/health
echo 如果能显示 {"status":"ok"}，则网络通
echo ===================================
pause
