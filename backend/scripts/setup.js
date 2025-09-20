const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up IMPARA NEWS Backend...\n');

// Check if .env exists
const envPath = path.join(__dirname, '../.env');
if (!fs.existsSync(envPath)) {
  console.log('❌ .env file not found!');
  console.log('📝 Please copy .env.example to .env and configure your settings.\n');
  process.exit(1);
}

try {
  console.log('📦 Installing dependencies...');
  execSync('npm install', { stdio: 'inherit', cwd: path.join(__dirname, '..') });
  
  console.log('\n🗄️  Setting up database...');
  execSync('npx prisma generate', { stdio: 'inherit', cwd: path.join(__dirname, '..') });
  execSync('npx prisma migrate dev --name init', { stdio: 'inherit', cwd: path.join(__dirname, '..') });
  
  console.log('\n✅ Setup complete!');
  console.log('\n🎉 You can now start the server with: npm run dev');
  console.log('\n📋 Default admin credentials:');
  console.log('   Email: admin@imparanews.com');
  console.log('   Password: admin123');
  console.log('\n🌐 Server will run on: http://localhost:5000');
  console.log('📚 API docs: http://localhost:5000/api');
  
} catch (error) {
  console.error('❌ Setup failed:', error.message);
  process.exit(1);
}
