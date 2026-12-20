@echo off
title HR Shield x TalentScout AI — Full Stack Launcher

echo ========================================================
echo   Launching HR Shield Sentinel (:5050) + TalentScout AI (:3000)
echo ========================================================

:: 1. Start HR Shield Sentinel (Flask) if not already listening on 5050
netstat -ano | findstr ":5050 " | findstr "LISTENING" >nul
if %errorlevel%==0 (
    echo [OK] HR Shield Sentinel is already running on port 5050.
) else (
    echo [..] Starting HR Shield Sentinel on port 5050...
    start "HR Shield Sentinel (:5050)" /min cmd /c "cd /d C:\Users\SHIBASHISH SAHOO\.gemini\antigravity\scratch\hr-shield && python app.py"
)

:: 2. Start TalentScout AI (Next.js) if not already listening on 3000
netstat -ano | findstr ":3000 " | findstr "LISTENING" >nul
if %errorlevel%==0 (
    echo [OK] TalentScout AI is already running on port 3000.
) else (
    echo [..] Starting TalentScout AI on port 3000...
    start "TalentScout AI (:3000)" /min cmd /c "cd /d C:\Users\SHIBASHISH SAHOO\.gemini\antigravity\scratch\talentscout-ai && npm run start"
)

timeout /t 3 /nobreak >nul
start "" "http://localhost:5050"
start "" "http://localhost:3000"

echo [DONE] Both dashboards are live and connected!
exit /b 0
