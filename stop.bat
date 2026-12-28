@echo off
setlocal
echo Stopping Staffora processes on ports 8080 and 5173...
powershell -NoProfile -Command "foreach ($p in @(8080, 5173)) { Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue } }"
echo Staffora processes stopped.
exit /b 0
