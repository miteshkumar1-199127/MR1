const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔧 Advanced EPERM Error Fix for Windows...');

// Function to run Windows commands safely
function runWindowsCommand(command, description) {
  try {
    console.log(`🔄 ${description}...`);
    execSync(command, { stdio: 'ignore' });
    console.log(`✅ ${description} completed`);
  } catch (error) {
    console.log(`⚠️  ${description} failed: ${error.message}`);
  }
}

// Function to wait for file system to settle
function waitForFileSystem(ms = 3000) {
  console.log(`⏳ Waiting ${ms}ms for file system to settle...`);
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Function to force unlock files using Windows tools
function forceUnlockFiles() {
  try {
    console.log('🔓 Attempting to unlock files...');
    
    // Use handle.exe if available (part of Sysinternals)
    try {
      execSync('handle.exe -p node.exe -nobanner', { stdio: 'ignore' });
    } catch (e) {
      // handle.exe not available, continue
    }
    
    // Force close any file handles
    runWindowsCommand('taskkill /F /IM node.exe /T', 'Killing all Node.js processes');
    runWindowsCommand('taskkill /F /IM npm.exe /T', 'Killing all npm processes');
    runWindowsCommand('taskkill /F /IM cmd.exe /FI "WINDOWTITLE eq npm*"', 'Killing npm command windows');
    
  } catch (error) {
    console.log(`⚠️  File unlock failed: ${error.message}`);
  }
}

// Function to set aggressive Windows permissions
function setAggressivePermissions() {
  try {
    console.log('🔐 Setting aggressive Windows permissions...');
    const projectDir = process.cwd();
    
    // Take ownership
    runWindowsCommand(`takeown /F "${projectDir}" /R /D Y`, 'Taking ownership of project directory');
    
    // Grant full permissions to everyone (temporary fix)
    runWindowsCommand(`icacls "${projectDir}" /grant Everyone:F /T`, 'Granting full permissions to Everyone');
    
    // Grant full permissions to current user
    runWindowsCommand(`icacls "${projectDir}" /grant %USERNAME%:F /T`, 'Granting full permissions to current user');
    
    // Reset inheritance
    runWindowsCommand(`icacls "${projectDir}" /reset /T`, 'Resetting permission inheritance');
    
  } catch (error) {
    console.log(`⚠️  Permission setting failed: ${error.message}`);
  }
}

// Function to clean all build artifacts aggressively
function aggressiveCleanup() {
  const dirsToClean = [
    '.next',
    'node_modules/.cache',
    '.turbo',
    'dist',
    'build',
    '.swc'
  ];
  
  dirsToClean.forEach(dir => {
    try {
      if (fs.existsSync(dir)) {
        console.log(`🧹 Removing ${dir}...`);
        
        // Try multiple methods to remove directory
        try {
          fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3, retryDelay: 1000 });
        } catch (e1) {
          try {
            execSync(`rmdir /S /Q "${dir}"`, { stdio: 'ignore' });
          } catch (e2) {
            try {
              execSync(`rd /S /Q "${dir}"`, { stdio: 'ignore' });
            } catch (e3) {
              console.log(`⚠️  Could not remove ${dir}: ${e3.message}`);
            }
          }
        }
        
        console.log(`✅ ${dir} removed`);
      }
    } catch (error) {
      console.log(`⚠️  Could not remove ${dir}: ${error.message}`);
    }
  });
}

// Function to disable Windows Defender real-time scanning temporarily
function suggestDefenderExclusion() {
  console.log('\n📋 IMPORTANT: Consider adding these exclusions to Windows Defender:');
  console.log(`   1. ${process.cwd()}`);
  console.log(`   2. ${process.cwd()}\\node_modules`);
  console.log(`   3. ${process.cwd()}\\.next`);
  console.log('\n   To add exclusions:');
  console.log('   - Open Windows Security');
  console.log('   - Go to Virus & threat protection');
  console.log('   - Click "Manage settings" under Virus & threat protection settings');
  console.log('   - Click "Add or remove exclusions"');
  console.log('   - Add the above folders as exclusions\n');
}

// Main advanced fix function
async function advancedEpermFix() {
  console.log('🚀 Starting Advanced EPERM Fix for Windows...\n');
  
  // Step 1: Force unlock all files
  forceUnlockFiles();
  await waitForFileSystem(2000);
  
  // Step 2: Set aggressive permissions
  setAggressivePermissions();
  await waitForFileSystem(1000);
  
  // Step 3: Aggressive cleanup
  aggressiveCleanup();
  await waitForFileSystem(2000);
  
  // Step 4: Clear all caches
  runWindowsCommand('npm cache clean --force', 'Clearing npm cache');
  runWindowsCommand('npm cache verify', 'Verifying npm cache');
  
  // Step 5: Suggest Defender exclusions
  suggestDefenderExclusion();
  
  // Step 6: Create fresh directories with proper permissions
  try {
    console.log('📁 Creating fresh build directories...');
    const buildDirs = ['.next', '.next/cache', '.next/server', '.next/static'];
    
    buildDirs.forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        // Set permissions on new directory
        try {
          execSync(`icacls "${dir}" /grant %USERNAME%:F /T`, { stdio: 'ignore' });
        } catch (e) {
          // Ignore permission errors on new directories
        }
      }
    });
    
    console.log('✅ Fresh build directories created');
  } catch (error) {
    console.log(`⚠️  Could not create build directories: ${error.message}`);
  }
  
  console.log('\n✨ Advanced EPERM fix completed!');
  console.log('🔄 Try running: npm run dev -- --no-turbo');
  console.log('💡 If issues persist, restart your computer and try again.');
}

// Run the advanced fix
advancedEpermFix().catch(console.error);
