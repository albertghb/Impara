@echo off
echo 🏗️  IMPARA NEWS - Production Build
echo =================================
echo.

REM Build Backend
echo 📡 Building backend for production...
cd backend

echo 📦 Installing production dependencies...
call npm ci --only=production
if errorlevel 1 (
    echo ❌ Failed to install backend dependencies
    pause
    exit /b 1
)

echo 🔨 Compiling TypeScript...
call npm run build
if errorlevel 1 (
    echo ❌ Failed to build backend
    pause
    exit /b 1
)

echo ✅ Backend build complete!
echo.

REM Build Admin Frontend
cd ..\admin
echo 🎨 Building admin dashboard for production...

echo 📦 Installing production dependencies...
call npm ci
if errorlevel 1 (
    echo ❌ Failed to install admin dependencies
    pause
    exit /b 1
)

echo 🔨 Building React app...
call npm run build
if errorlevel 1 (
    echo ❌ Failed to build admin dashboard
    pause
    exit /b 1
)

echo ✅ Admin dashboard build complete!
echo.

cd ..

echo 🎉 Production build completed successfully!
echo.
echo 📁 Built files:
echo   Backend: backend/dist/
echo   Admin: admin/dist/
echo.
echo 🚀 To start production server:
echo   cd backend && npm start
echo.
pause
