const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔧 Ultimate EPERM Error Fix - Starting...\n');

function executeCommand(command, description) {
  try {
    console.log(`⚡ ${description}...`);
    const result = execSync(command, { 
      stdio: 'inherit', 
      cwd: process.cwd(),
      timeout: 30000 
    });
    console.log(`✅ ${description} - Success\n`);
    return true;
  } catch (error) {
    console.log(`⚠️ ${description} - Warning: ${error.message}\n`);
    return false;
  }
}

function removeDirectory(dirPath, description) {
  try {
    if (fs.existsSync(dirPath)) {
      console.log(`🗑️ ${description}...`);
      fs.rmSync(dirPath, { recursive: true, force: true });
      console.log(`✅ ${description} - Success\n`);
    } else {
      console.log(`ℹ️ ${description} - Directory doesn't exist, skipping\n`);
    }
    return true;
  } catch (error) {
    console.log(`⚠️ ${description} - Warning: ${error.message}\n`);
    return false;
  }
}

async function main() {
  console.log('🎯 Step 1: Killing all Node.js processes');
  executeCommand('taskkill /F /IM node.exe', 'Terminating Node.js processes');
  executeCommand('taskkill /F /IM npm.exe', 'Terminating npm processes');
  
  console.log('🎯 Step 2: Cleaning build directories');
  removeDirectory('.next', 'Removing .next directory');
  removeDirectory('node_modules\\.cache', 'Removing node_modules cache');
  removeDirectory('node_modules\\.prisma', 'Removing Prisma client cache');
  removeDirectory('.turbo', 'Removing Turbo cache');
  
  console.log('🎯 Step 3: Cleaning npm cache');
  executeCommand('npm cache clean --force', 'Cleaning npm cache');
  executeCommand('npm cache verify', 'Verifying npm cache');
  
  console.log('🎯 Step 4: Regenerating Prisma client');
  executeCommand('npx prisma generate', 'Regenerating Prisma client');
  
  console.log('🎯 Step 5: Setting up environment');
  // Create a temporary .env file if it doesn't exist
  if (!fs.existsSync('.env.local')) {
    console.log('📝 Creating temporary .env.local file...');
    const envContent = `# Temporary environment file
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="temp-secret-for-development"
NEXTAUTH_URL="http://localhost:3000"
`;
    fs.writeFileSync('.env.local', envContent);
    console.log('✅ Created .env.local file\n');
  }
  
  console.log('🎯 Step 6: Starting development server with polling');
  console.log('🚀 Attempting to start Next.js development server...\n');
  
  try {
    // Try to start the server with polling enabled for Windows
    console.log('Starting server with: npm run dev');
    execSync('npm run dev', { 
      stdio: 'inherit',
      cwd: process.cwd()
    });
  } catch (error) {
    console.log('\n⚠️ Development server stopped or encountered an error');
    console.log('This is normal if you stopped the server with Ctrl+C\n');
  }
}

// Handle process termination gracefully
process.on('SIGINT', () => {
  console.log('\n🛑 Fix script interrupted by user');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Fix script terminated');
  process.exit(0);
});

main().catch(error => {
  console.error('❌ Ultimate EPERM fix failed:', error);
  process.exit(1);
});
