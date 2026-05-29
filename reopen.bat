@echo off
taskkill /f /im "微信web开发者工具.exe" >nul 2>&1
timeout /t 2 /nobreak >nul
start "" "C:\Program Files (x86)\Tencent\微信web开发者工具\微信web开发者工具.exe" "C:\myapp"
exit