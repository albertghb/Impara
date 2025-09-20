@echo off
echo 🚀 Starting IMPARA NEWS Development Environment...
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js is available

REM Start backend server
echo 📡 Starting backend server...
start "IMPARA Backend" cmd /k "cd /d backend && npm run dev"

REM Wait a moment for backend to start
timeout /t 3 /nobreak >nul

REM Start admin frontend
echo 🎨 Starting admin dashboard...
start "IMPARA Admin" cmd /k "cd /d admin && npm run dev"

echo.
echo 🎉 Development environment started!
echo.
echo 📡 Backend API: http://localhost:1120
echo 🎨 Admin Dashboard: http://localhost:5173
echo.
echo ℹ️  Default admin credentials:
echo    Email: admin@imparanews.com
echo    Password: admin123
echo.
echo Press any key to exit...
pause >nul
