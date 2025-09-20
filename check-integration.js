const axios = require('axios');
const fs = require('fs');
const path = require('path');

console.log('🔍 IMPARA NEWS - Integration Health Check');
console.log('=========================================\n');

async function checkBackend() {
  console.log('📡 Checking backend server...');
  try {
    const response = await axios.get('http://localhost:1120/health', { timeout: 5000 });
    console.log('✅ Backend server is running');
    console.log(`   Status: ${response.data.status}`);
    console.log(`   Environment: ${response.data.environment}`);
    console.log(`   Uptime: ${Math.floor(response.data.uptime)}s`);
    return true;
  } catch (error) {
    console.log('❌ Backend server is not responding');
    console.log('   Make sure to run: cd backend && npm run dev');
    return false;
  }
}

async function checkAPI() {
  console.log('\n🔗 Checking API endpoints...');
  try {
    const response = await axios.get('http://localhost:1120/api', { timeout: 5000 });
    console.log('✅ API endpoints are accessible');
    console.log(`   Version: ${response.data.version}`);
    console.log('   Available endpoints:');
    Object.entries(response.data.endpoints).forEach(([key, value]) => {
      console.log(`     ${key}: ${value}`);
    });
    return true;
  } catch (error) {
    console.log('❌ API endpoints are not accessible');
    return false;
  }
}

async function checkDatabase() {
  console.log('\n🗄️  Checking database...');
  const dbPath = path.join(__dirname, 'backend', 'prisma', 'dev.db');
  if (fs.existsSync(dbPath)) {
    console.log('✅ Database file exists');
    const stats = fs.statSync(dbPath);
    console.log(`   Size: ${Math.floor(stats.size / 1024)}KB`);
    console.log(`   Modified: ${stats.mtime.toLocaleString()}`);
    return true;
  } else {
    console.log('❌ Database file not found');
    console.log('   Run: cd backend && npx prisma migrate dev');
    return false;
  }
}

function checkFiles() {
  console.log('\n📁 Checking project files...');
  const requiredFiles = [
    'backend/.env',
    'backend/package.json',
    'backend/src/server.ts',
    'backend/prisma/schema.prisma',
    'admin/.env',
    'admin/package.json',
    'admin/src/App.tsx',
    'admin/src/lib/api.ts'
  ];

  let allFilesExist = true;
  requiredFiles.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
      console.log(`✅ ${file}`);
    } else {
      console.log(`❌ ${file} - MISSING`);
      allFilesExist = false;
    }
  });

  return allFilesExist;
}

async function checkAuth() {
  console.log('\n🔐 Checking authentication...');
  try {
    const response = await axios.post('http://localhost:1120/api/auth/login', {
      email: 'admin@imparanews.com',
      password: 'admin123'
    }, { timeout: 5000 });
    
    console.log('✅ Authentication is working');
    console.log(`   Admin user: ${response.data.data.user.email}`);
    console.log(`   Role: ${response.data.data.user.role}`);
    return true;
  } catch (error) {
    console.log('❌ Authentication failed');
    if (error.response?.status === 401) {
      console.log('   Invalid credentials - run database seed');
    } else {
      console.log('   Server error or not running');
    }
    return false;
  }
}

async function main() {
  const checks = [
    { name: 'Files', fn: checkFiles },
    { name: 'Database', fn: checkDatabase },
    { name: 'Backend', fn: checkBackend },
    { name: 'API', fn: checkAPI },
    { name: 'Auth', fn: checkAuth }
  ];

  let passedChecks = 0;
  
  for (const check of checks) {
    const result = await check.fn();
    if (result) passedChecks++;
  }

  console.log('\n📊 Integration Status');
  console.log('====================');
  console.log(`Passed: ${passedChecks}/${checks.length} checks`);
  
  if (passedChecks === checks.length) {
    console.log('🎉 All checks passed! Integration is working perfectly.');
    console.log('\n🚀 Next steps:');
    console.log('1. Open http://localhost:5173 for admin dashboard');
    console.log('2. Login with: admin@imparanews.com / admin123');
  } else {
    console.log('⚠️  Some checks failed. Please fix the issues above.');
    console.log('\n🔧 Quick fixes:');
    console.log('- Run: setup-complete.bat');
    console.log('- Run: start-dev.bat');
  }
}

main().catch(console.error);
