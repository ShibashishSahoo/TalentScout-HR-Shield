@echo off
title HR Shield Sentinel Launcher
cd /d "C:\Users\SHIBASHISH SAHOO\.gemini\antigravity\scratch\hr-shield"

echo Checking if HR Shield is already running on port 5050...
netstat -ano | findstr ":5050 " | findstr "LISTENING" >nul
if %errorlevel%==0 (
    echo HR Shield is already running! Opening browser...
    start "" "http://localhost:5050"
    exit /b 0
)

echo Starting HR Shield Flask Server...
start "HR Shield Server" /min cmd /c "python app.py"

timeout /t 2 /nobreak >nul
start "" "http://localhost:5050"
echo HR Shield opened at http://localhost:5050
exit /b 0
