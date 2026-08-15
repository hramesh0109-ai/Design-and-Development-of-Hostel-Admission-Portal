@echo off
title Hostel Admission Portal - Node.js Server
echo ========================================================
echo   Hostel Admission Portal - Node.js Express Server
echo ========================================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed on this system.
    echo Please download and install Node.js from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo [OK] Node.js detected:
node --version
echo.

REM Install dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo Installing required npm packages...
    call npm install
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to install npm dependencies.
        pause
        exit /b 1
    )
    echo.
)

echo Starting Node.js backend server...
echo Access the application in your browser at: http://localhost:8000
echo Press Ctrl+C in this window to stop the server.
echo.

npm start
pause
