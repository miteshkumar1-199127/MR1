const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔍 Debugging Sign Out Issue...\n');

// Check if .env.local exists and has required NextAuth variables
const envPath = path.join(__dirname, '.env.local');
console.log('1. Checking environment variables...');

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  console.log('✅ .env.local file exists');
  
  const requiredVars = ['NEXTAUTH_SECRET', 'NEXTAUTH_URL'];
  const missingVars = [];
  
  requiredVars.forEach(varName => {
    if (!envContent.includes(varName)) {
      missingVars.push(varName);
    }
  });
  
  if (missingVars.length > 0) {
    console.log('❌ Missing required environment variables:', missingVars.join(', '));
    console.log('   This could cause sign out issues!');
  } else {
    console.log('✅ All required NextAuth environment variables are present');
  }
} else {
  console.log('❌ .env.local file not found - this will cause authentication issues!');
}

// Check package.json for NextAuth version
console.log('\n2. Checking NextAuth installation...');
const packageJsonPath = path.join(__dirname, 'package.json');
if (fs.existsSync(packageJsonPath)) {
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
  const nextAuthVersion = packageJson.dependencies?.['next-auth'] || packageJson.devDependencies?.['next-auth'];
  
  if (nextAuthVersion) {
    console.log(`✅ NextAuth version: ${nextAuthVersion}`);
  } else {
    console.log('❌ NextAuth not found in package.json');
  }
}

// Check if NextAuth route exists and is properly configured
console.log('\n3. Checking NextAuth route configuration...');
const authRoutePath = path.join(__dirname, 'src/app/api/auth/[...nextauth]/route.ts');
if (fs.existsSync(authRoutePath)) {
  console.log('✅ NextAuth route file exists');
  const routeContent = fs.readFileSync(authRoutePath, 'utf8');
  
  // Check for common issues
  if (!routeContent.includes('export { handler as GET, handler as POST }')) {
    console.log('❌ Missing proper route exports - this will cause sign out to fail!');
  } else {
    console.log('✅ Route exports are properly configured');
  }
  
  if (!routeContent.includes('NextAuthOptions')) {
    console.log('❌ NextAuthOptions not found');
  } else {
    console.log('✅ NextAuthOptions configuration found');
  }
} else {
  console.log('❌ NextAuth route file not found');
}

// Check dashboard layout for sign out implementation
console.log('\n4. Checking sign out implementation...');
const layoutPath = path.join(__dirname, 'src/app/dashboard/layout.tsx');
if (fs.existsSync(layoutPath)) {
  const layoutContent = fs.readFileSync(layoutPath, 'utf8');
  
  if (layoutContent.includes('signOut')) {
    console.log('✅ signOut function is imported and used');
  } else {
    console.log('❌ signOut function not found in dashboard layout');
  }
  
  if (layoutContent.includes('handleSignOut')) {
    console.log('✅ handleSignOut function is implemented');
  } else {
    console.log('❌ handleSignOut function not found');
  }
} else {
  console.log('❌ Dashboard layout file not found');
}

console.log('\n5. Potential fixes for sign out issues:');
console.log('   - Ensure NEXTAUTH_SECRET and NEXTAUTH_URL are set in .env.local');
console.log('   - Check browser console for JavaScript errors');
console.log('   - Verify NextAuth session is properly initialized');
console.log('   - Clear browser cookies and localStorage');
console.log('   - Check network tab for failed API requests to /api/auth/signout');

console.log('\n🔧 Creating a comprehensive fix...');
