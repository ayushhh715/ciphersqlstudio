@echo off
REM ================================================
REM CipherSQLStudio – Local Development Startup
REM ================================================
REM Requirements:
REM   - Node.js 18+
REM   - PostgreSQL running on port 5432 (or via Docker)
REM   - MongoDB running on port 27017 (or via Docker)
REM
REM Usage: Double-click or run from cmd:
REM   start-dev.bat

echo ╔════════════════════════════════════════╗
echo ║       CipherSQLStudio Dev Start        ║
echo ╚════════════════════════════════════════╝
echo.

REM Check Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js not found. Please install Node.js 18+
    pause
    exit /b 1
)
echo [OK] Node.js found

REM Install backend dependencies if needed
if not exist "backend\node_modules\" (
    echo [SETUP] Installing backend dependencies...
    cd backend
    call npm install
    cd ..
    echo [OK] Backend dependencies installed
)

REM Install frontend dependencies if needed
if not exist "frontend\node_modules\" (
    echo [SETUP] Installing frontend dependencies...
    cd frontend
    call npm install
    cd ..
    echo [OK] Frontend dependencies installed
)

REM Check if .env exists in backend
if not exist "backend\.env" (
    echo [SETUP] Creating backend .env from example...
    copy "backend\.env.example" "backend\.env"
    echo [WARN] Please edit backend\.env and add your GEMINI_API_KEY and DB credentials
)

echo.
echo [INFO] Starting Backend (port 5000)...
start "CipherSQL Backend" cmd /k "cd /d %~dp0backend && npm run dev"

timeout /t 2 /nobreak >nul

echo [INFO] Starting Frontend (port 3000)...
start "CipherSQL Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ╔════════════════════════════════════════╗
echo ║  CipherSQLStudio is starting up!       ║
echo ║                                        ║
echo ║  Backend:  http://localhost:5000       ║
echo ║  Frontend: http://localhost:3000       ║
echo ║                                        ║
echo ║  Run seed:  cd backend ^& npm run seed  ║
echo ╚════════════════════════════════════════╝
echo.
pause
