@echo off
echo 🚀 IMPARA NEWS - Complete Setup Script
echo =====================================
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
echo.

REM Setup Backend
echo 📡 Setting up backend...
cd backend

REM Install backend dependencies
echo 📦 Installing backend dependencies...
call npm install
if errorlevel 1 (
    echo ❌ Failed to install backend dependencies
    pause
    exit /b 1
)

REM Generate Prisma client
echo 🗄️  Generating Prisma client...
call npx prisma generate
if errorlevel 1 (
    echo ❌ Failed to generate Prisma client
    pause
    exit /b 1
)

REM Run database migrations
echo 🗄️  Running database migrations...
call npx prisma migrate dev --name init
if errorlevel 1 (
    echo ⚠️  Migration may have failed, but continuing...
)

REM Seed database
echo 🌱 Seeding database...
call npm run seed
if errorlevel 1 (
    echo ⚠️  Seeding may have failed (possibly already seeded), but continuing...
)

echo ✅ Backend setup complete!
echo.

REM Setup Admin Frontend
cd ..\admin
echo 🎨 Setting up admin dashboard...

REM Install admin dependencies
echo 📦 Installing admin dependencies...
call npm install
if errorlevel 1 (
    echo ❌ Failed to install admin dependencies
    pause
    exit /b 1
)

echo ✅ Admin dashboard setup complete!
echo.

cd ..

echo 🎉 Complete setup finished successfully!
echo.
echo 📋 Next steps:
echo 1. Run 'start-dev.bat' to start both servers
echo 2. Open http://localhost:5173 for admin dashboard
echo 3. Login with: admin@imparanews.com / admin123
echo.
echo 📡 Backend will run on: http://localhost:1120
echo 🎨 Admin will run on: http://localhost:5173
echo.
pause
