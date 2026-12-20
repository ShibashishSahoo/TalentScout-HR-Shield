@echo off
title TalentScout AI Launcher
cd /d "C:\Users\SHIBASHISH SAHOO\.gemini\antigravity\scratch\talentscout-ai"

echo Checking if TalentScout AI is already running on port 3000...
netstat -ano | findstr ":3000 " | findstr "LISTENING" >nul
if %errorlevel%==0 (
    echo Server is already running! Opening browser...
    start "" "http://localhost:3000"
    exit /b 0
)

echo Starting TalentScout AI server...
start "TalentScout AI Server" /min cmd /c "npm run start"

timeout /t 3 /nobreak >nul
start "" "http://localhost:3000"
echo TalentScout AI opened at http://localhost:3000
exit /b 0
