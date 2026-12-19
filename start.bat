@echo off
REM ============================================================
REM  Startup Idea Validation Platform – Windows Startup Script
REM ============================================================
title AI Startup Validator

echo.
echo  ============================================
echo   🚀  AI Startup Idea Validation Platform
echo  ============================================
echo.

REM ── Check prerequisites ──────────────────────────────────
where java  >nul 2>&1 || (echo [ERROR] Java 17+ not found. Download: https://adoptium.net/ && pause && exit /b 1)
set "MVN_CMD=mvn"
where mvn >nul 2>&1 || (
  if exist "C:\tools\apache-maven-3.9.6\bin\mvn.cmd" (
    set "MVN_CMD=C:\tools\apache-maven-3.9.6\bin\mvn.cmd"
  ) else (
    echo [ERROR] Maven not found. Download: https://maven.apache.org/ && pause && exit /b 1
  )
)
where node  >nul 2>&1 || (echo [ERROR] Node.js not found. Download: https://nodejs.org/ && pause && exit /b 1)
echo [OK] Prerequisites found

REM ── Kill any process on port 8080 ────────────────────────
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8080 "') do (
  taskkill /F /PID %%a >nul 2>&1
)

REM ── Install frontend deps if needed ──────────────────────
IF NOT EXIST "frontend\node_modules" (
  echo [!] Installing frontend dependencies...
  cd frontend && npm install && cd ..
)
echo [OK] Frontend dependencies ready

REM ── Start backend ─────────────────────────────────────────
echo [*] Starting Spring Boot backend on :8080 ...
start "Backend" cmd /c "cd backend && %MVN_CMD% spring-boot:run --no-transfer-progress"

REM ── Wait a few seconds for backend ───────────────────────
echo [*] Waiting for backend to start (15s)...
timeout /t 15 /nobreak >nul

REM ── Start frontend ────────────────────────────────────────
echo [*] Starting Vite frontend on :5173 ...
start "Frontend" cmd /c "cd frontend && npm run dev"

timeout /t 2 /nobreak >nul

echo.
echo  ============================================
echo   Browser URL: http://localhost:5173
echo   Backend API: http://localhost:8080
echo   Login:       admin / admin123
echo  ============================================
echo.
echo  Both servers are running in separate windows.
echo  Close those windows to stop the servers.
echo.
pause
