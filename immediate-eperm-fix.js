const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Immediate EPERM Fix for Windows - Starting...\n');

// Function to run commands safely
function runCommand(command, description) {
  try {
    console.log(`🔄 ${description}...`);
    execSync(command, { stdio: 'inherit' });
    console.log(`✅ ${description} completed\n`);
  } catch (error) {
    console.log(`⚠️  ${description} failed: ${error.message}\n`);
  }
}

// Function to remove directories safely
function removeDirectory(dirPath) {
  try {
    if (fs.existsSync(dirPath)) {
      console.log(`🧹 Removing ${dirPath}...`);
      fs.rmSync(dirPath, { recursive: true, force: true, maxRetries: 3, retryDelay: 1000 });
      console.log(`✅ ${dirPath} removed successfully\n`);
    } else {
      console.log(`ℹ️  ${dirPath} does not exist, skipping\n`);
    }
  } catch (error) {
    console.log(`⚠️  Could not remove ${dirPath}: ${error.message}\n`);
    // Try alternative method
    try {
      execSync(`rmdir /S /Q "${dirPath}"`, { stdio: 'ignore' });
      console.log(`✅ ${dirPath} removed using rmdir\n`);
    } catch (e) {
      console.log(`❌ Failed to remove ${dirPath} with both methods\n`);
    }
  }
}

async function immediateEpermFix() {
  console.log('Step 1: Killing all Node.js processes...');
  runCommand('taskkill /F /IM node.exe /T', 'Killing Node.js processes');
  runCommand('taskkill /F /IM npm.exe /T', 'Killing npm processes');
  
  // Wait for processes to fully terminate
  console.log('⏳ Waiting for processes to terminate...');
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  console.log('Step 2: Removing build directories...');
  removeDirectory('.next');
  removeDirectory('node_modules/.cache');
  removeDirectory('.turbo');
  removeDirectory('dist');
  removeDirectory('build');
  
  console.log('Step 3: Clearing npm cache...');
  runCommand('npm cache clean --force', 'Clearing npm cache');
  runCommand('npm cache verify', 'Verifying npm cache');
  
  console.log('Step 4: Setting Windows permissions...');
  const projectDir = process.cwd();
  runCommand(`icacls "${projectDir}" /grant %USERNAME%:F /T`, 'Setting full permissions');
  
  console.log('Step 5: Creating fresh .next directory with proper permissions...');
  try {
    if (!fs.existsSync('.next')) {
      fs.mkdirSync('.next', { recursive: true });
      fs.mkdirSync('.next/cache', { recursive: true });
      fs.mkdirSync('.next/server', { recursive: true });
      fs.mkdirSync('.next/static', { recursive: true });
      console.log('✅ Fresh .next directory structure created\n');
    }
  } catch (error) {
    console.log(`⚠️  Could not create .next directories: ${error.message}\n`);
  }
  
  console.log('✨ EPERM fix completed successfully!');
  console.log('🔄 You can now try running: npm run dev:safe');
  console.log('💡 If issues persist, consider adding Windows Defender exclusions for this project folder.\n');
}

// Run the fix
immediateEpermFix().catch(console.error);
