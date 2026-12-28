@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo ========================================================
echo   Staffora Enterprise EMS - Windows Setup
echo ========================================================

where java >nul 2>&1 || (echo [ERROR] Java 17+ is required on PATH. & exit /b 1)
where node >nul 2>&1 || (echo [ERROR] Node.js is required on PATH. & exit /b 1)
where npm >nul 2>&1 || (echo [ERROR] npm is required on PATH. & exit /b 1)

set "MVN_CMD=mvn"
where mvn >nul 2>&1
if errorlevel 1 (
  for /f "delims=" %%F in ('dir /s /b "%USERPROFILE%\.m2\wrapper\dists\mvn.cmd" 2^>nul') do set "MVN_CMD=%%F"
)
if not exist "%MVN_CMD%" (
  where mvn >nul 2>&1 || (echo [ERROR] Maven CLI not found. Install Maven or populate wrapper cache. & exit /b 1)
)

where mysql >nul 2>&1 && echo [OK] MySQL CLI detected. || echo [WARN] MySQL CLI not on PATH. Default local mode or Docker MySQL can be used.

if not exist ".env" copy ".env.example" ".env" >nul
if not exist "logs" mkdir "logs"
if not exist ".pids" mkdir ".pids"

echo [1/3] Running Backend Tests and Packaging...
cd /d "%~dp0backend"
call "%MVN_CMD%" test package
if errorlevel 1 (echo [ERROR] Backend Maven build failed. & exit /b 1)

echo [2/3] Installing Frontend Dependencies...
cd /d "%~dp0frontend"
call npm install --no-fund --no-audit
if errorlevel 1 (echo [ERROR] Frontend npm install failed. & exit /b 1)

echo [3/3] Running Frontend Tests and Production Build...
call npm test && call npm run build
if errorlevel 1 (echo [ERROR] Frontend tests/build failed. & exit /b 1)

echo ========================================================
echo [SUCCESS] Staffora setup complete. Run start.bat next.
echo ========================================================
exit /b 0
