@echo off
echo.
echo ========================================
echo   TITAN++ Ultra - Starting System
echo ========================================
echo.
echo Starting Backend Server on port 3001...
start "TITAN++ Backend" cmd /k "npm run dev"
timeout /t 3 /nobreak >nul
echo.
echo Starting Frontend UI on port 5000...
start "TITAN++ Frontend" cmd /k "cd ui && npm run dev"
echo.
echo ========================================
echo   TITAN++ Ultra is starting!
echo ========================================
echo.
echo   Backend API: http://localhost:3001
echo   Frontend UI: http://localhost:5000
echo.
echo   Wait a few seconds, then open:
echo   http://localhost:5000
echo.
echo   To STOP: Close both command windows
echo ========================================
echo.
pause
