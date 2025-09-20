@echo off
echo.
echo ========================================
echo   IMPARA NEWS - Complete Setup
echo ========================================
echo.

echo 🚀 Setting up your complete admin system...
echo.

REM Setup Backend
echo 📦 Setting up Backend...
cd backend
if not exist .env (
    echo 📝 Creating .env file...
    copy .env.example .env
)

echo 📦 Installing backend dependencies...
call npm install

echo 🗄️ Setting up database...
call npx prisma generate
call npx prisma migrate dev --name init
call npx prisma db seed

echo.
echo ✅ Backend setup complete!
echo.

REM Setup Admin Dashboard
echo 🎨 Setting up Admin Dashboard...
cd ..\admin
if not exist .env (
    echo 📝 Creating .env file...
    copy .env.example .env
)

echo 📦 Installing admin dependencies...
call npm install

echo.
echo ✅ Admin dashboard setup complete!
echo.

REM Final instructions
echo ========================================
echo   🎉 SETUP COMPLETE!
echo ========================================
echo.
echo 🚀 To start your admin system:
echo.
echo 1. Start Backend (Terminal 1):
echo    cd backend
echo    npm run dev
echo    (Server: http://localhost:5000)
echo.
echo 2. Start Admin Dashboard (Terminal 2):
echo    cd admin  
echo    npm run dev
echo    (Admin: http://localhost:3001)
echo.
echo 🔐 Login Credentials:
echo    Email: admin@imparanews.com
echo    Password: admin123
echo.
echo 📚 Check QUICK-START.md for detailed instructions
echo.
pause
