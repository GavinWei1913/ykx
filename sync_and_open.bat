@echo off
echo Syncing files...
xcopy /E /Y /I "C:\Users\魏丹霞\AppData\Local\Temp\lastai-code-*\pages" "C:\myapp\pages\" >nul 2>&1
xcopy /E /Y /I "C:\Users\魏丹霞\AppData\Local\Temp\lastai-code-*\images" "C:\myapp\images\" >nul 2>&1
xcopy /Y "C:\Users\魏丹霞\AppData\Local\Temp\lastai-code-*\app.js" "C:\myapp\" >nul 2>&1
xcopy /Y "C:\Users\魏丹霞\AppData\Local\Temp\lastai-code-*\app.json" "C:\myapp\" >nul 2>&1
xcopy /Y "C:\Users\魏丹霞\AppData\Local\Temp\lastai-code-*\app.wxss" "C:\myapp\" >nul 2>&1
echo Files synced.

echo Reopening project...
"C:\Program Files (x86)\Tencent\微信web开发者工具\cli.bat" close --project-path "C:\myapp"
"C:\Program Files (x86)\Tencent\微信web开发者工具\cli.bat" open --project-path "C:\myapp"
"C:\Program Files (x86)\Tencent\微信web开发者工具\cli.bat" clear --project-path "C:\myapp"
echo Done.
pause
