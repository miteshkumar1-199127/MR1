const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔧 Starting EPERM Error Fix...');

// Function to safely remove directory
function safeRemoveDir(dirPath) {
  try {
    if (fs.existsSync(dirPath)) {
      console.log(`📁 Removing ${dirPath}...`);
      fs.rmSync(dirPath, { recursive: true, force: true });
      console.log(`✅ Successfully removed ${dirPath}`);
    }
  } catch (error) {
    console.log(`⚠️  Could not remove ${dirPath}: ${error.message}`);
  }
}

// Function to kill all node processes
function killNodeProcesses() {
  try {
    console.log('🔄 Killing existing Node.js processes...');
    execSync('taskkill /F /IM node.exe', { stdio: 'ignore' });
    console.log('✅ Node.js processes terminated');
  } catch (error) {
    console.log('ℹ️  No Node.js processes to terminate');
  }
}

// Function to clear npm cache
function clearNpmCache() {
  try {
    console.log('🧹 Clearing npm cache...');
    execSync('npm cache clean --force', { stdio: 'inherit' });
    console.log('✅ npm cache cleared');
  } catch (error) {
    console.log(`⚠️  Could not clear npm cache: ${error.message}`);
  }
}

// Function to set proper permissions (Windows)
function setPermissions() {
  try {
    console.log('🔐 Setting proper permissions...');
    const projectDir = process.cwd();
    
    // Grant full control to current user
    execSync(`icacls "${projectDir}" /grant %USERNAME%:F /T`, { stdio: 'ignore' });
    console.log('✅ Permissions set successfully');
  } catch (error) {
    console.log(`⚠️  Could not set permissions: ${error.message}`);
  }
}

// Main fix function
async function fixEpermErrors() {
  console.log('🚀 Starting comprehensive EPERM fix...\n');
  
  // Step 1: Kill existing processes
  killNodeProcesses();
  
  // Step 2: Wait a moment for processes to fully terminate
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Step 3: Remove problematic directories
  safeRemoveDir('.next');
  safeRemoveDir('node_modules/.cache');
  
  // Step 4: Clear npm cache
  clearNpmCache();
  
  // Step 5: Set proper permissions
  setPermissions();
  
  // Step 6: Create .next directory with proper permissions
  try {
    console.log('📁 Creating fresh .next directory...');
    if (!fs.existsSync('.next')) {
      fs.mkdirSync('.next', { recursive: true });
    }
    console.log('✅ Fresh .next directory created');
  } catch (error) {
    console.log(`⚠️  Could not create .next directory: ${error.message}`);
  }
  
  console.log('\n✨ EPERM fix completed!');
  console.log('🔄 You can now run: npm run dev');
}

// Run the fix
fixEpermErrors().catch(console.error);
