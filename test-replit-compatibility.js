#!/usr/bin/env node

/**
 * Replit Compatibility Test Script
 * Tests all Replit-specific configurations and dependencies
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Testing Replit Compatibility...\n');

// Test 1: Check required files exist
console.log('📁 Checking required files...');
const requiredFiles = [
  '.replit',
  'package.json',
  'next.config.js',
  '.env.example',
  'replit-setup.sh',
  'prisma/schema.prisma',
  'REPLIT_QUICK_START.md',
  'REPLIT_COMPATIBILITY_COMPLETE.md'
];

let filesOk = true;
requiredFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`  ✅ ${file}`);
  } else {
    console.log(`  ❌ ${file} - MISSING`);
    filesOk = false;
  }
});

// Test 2: Check .replit configuration
console.log('\n⚙️ Checking .replit configuration...');
try {
  const replitConfig = fs.readFileSync('.replit', 'utf8');
  
  const checks = [
    { name: 'run command', pattern: /run = "npm run dev:safe"/ },
    { name: 'entrypoint', pattern: /entrypoint = "src\/app\/page\.tsx"/ },
    { name: 'DATABASE_URL', pattern: /DATABASE_URL = "file:\.\/dev\.db"/ },
    { name: 'NEXTAUTH_URL', pattern: /NEXTAUTH_URL = "https:\/\/\$REPL_SLUG\.\$REPL_OWNER\.repl\.co"/ },
    { name: 'TypeScript support', pattern: /\[languages\.typescript\]/ }
  ];
  
  checks.forEach(check => {
    if (check.pattern.test(replitConfig)) {
      console.log(`  ✅ ${check.name}`);
    } else {
      console.log(`  ❌ ${check.name} - NOT CONFIGURED`);
      filesOk = false;
    }
  });
} catch (error) {
  console.log('  ❌ Error reading .replit file');
  filesOk = false;
}

// Test 3: Check package.json scripts
console.log('\n📦 Checking package.json scripts...');
try {
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  
  const requiredScripts = [
    'replit',
    'replit:setup',
    'replit:build',
    'replit:reset',
    'dev:safe',
    'setup',
    'postinstall'
  ];
  
  requiredScripts.forEach(script => {
    if (packageJson.scripts && packageJson.scripts[script]) {
      console.log(`  ✅ ${script}: ${packageJson.scripts[script]}`);
    } else {
      console.log(`  ❌ ${script} - MISSING`);
      filesOk = false;
    }
  });
} catch (error) {
  console.log('  ❌ Error reading package.json');
  filesOk = false;
}

// Test 4: Check next.config.js optimizations
console.log('\n⚡ Checking Next.js configuration...');
try {
  const nextConfig = fs.readFileSync('next.config.js', 'utf8');
  
  const optimizations = [
    { name: 'outputFileTracingRoot', pattern: /outputFileTracingRoot: process\.cwd\(\)/ },
    { name: 'file watching', pattern: /poll: 1000/ },
    { name: 'Replit domains', pattern: /domains: \['replit\.com', 'replitusercontent\.com'\]/ },
    { name: 'SAMEORIGIN frame', pattern: /value: 'SAMEORIGIN'/ },
    { name: 'standalone output', pattern: /output: process\.env\.NODE_ENV === 'production' \? 'standalone' : undefined/ }
  ];
  
  optimizations.forEach(opt => {
    if (opt.pattern.test(nextConfig)) {
      console.log(`  ✅ ${opt.name}`);
    } else {
      console.log(`  ❌ ${opt.name} - NOT CONFIGURED`);
      filesOk = false;
    }
  });
} catch (error) {
  console.log('  ❌ Error reading next.config.js');
  filesOk = false;
}

// Test 5: Check Prisma configuration
console.log('\n🗄️ Checking Prisma configuration...');
try {
  const prismaSchema = fs.readFileSync('prisma/schema.prisma', 'utf8');
  
  if (prismaSchema.includes('provider = "sqlite"')) {
    console.log('  ✅ SQLite provider configured');
  } else {
    console.log('  ❌ SQLite provider not configured');
    filesOk = false;
  }
  
  if (prismaSchema.includes('url      = "file:./dev.db"')) {
    console.log('  ✅ Database URL configured for Replit');
  } else {
    console.log('  ❌ Database URL not configured for Replit');
    filesOk = false;
  }
} catch (error) {
  console.log('  ❌ Error reading Prisma schema');
  filesOk = false;
}

// Test 6: Check environment template
console.log('\n🔐 Checking environment template...');
try {
  const envExample = fs.readFileSync('.env.example', 'utf8');
  
  const envVars = [
    'DATABASE_URL',
    'NEXTAUTH_URL',
    'NEXTAUTH_SECRET'
  ];
  
  envVars.forEach(envVar => {
    if (envExample.includes(envVar)) {
      console.log(`  ✅ ${envVar} template provided`);
    } else {
      console.log(`  ❌ ${envVar} template missing`);
      filesOk = false;
    }
  });
} catch (error) {
  console.log('  ❌ Error reading .env.example');
  filesOk = false;
}

// Test 7: Check dependencies
console.log('\n📚 Checking key dependencies...');
try {
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  
  const keyDeps = [
    'next',
    'react',
    'prisma',
    '@prisma/client',
    'next-auth',
    'tailwindcss'
  ];
  
  keyDeps.forEach(dep => {
    if (packageJson.dependencies[dep] || packageJson.devDependencies[dep]) {
      console.log(`  ✅ ${dep}`);
    } else {
      console.log(`  ❌ ${dep} - MISSING`);
      filesOk = false;
    }
  });
} catch (error) {
  console.log('  ❌ Error checking dependencies');
  filesOk = false;
}

// Final result
console.log('\n' + '='.repeat(50));
if (filesOk) {
  console.log('🎉 ALL TESTS PASSED! Your app is fully Replit-compatible!');
  console.log('\n✅ Ready for deployment to Replit');
  console.log('📖 See REPLIT_QUICK_START.md for deployment instructions');
  console.log('🌐 Your app will be available at: https://your-repl-name.your-username.repl.co');
} else {
  console.log('❌ SOME TESTS FAILED! Please check the issues above.');
  console.log('📖 Refer to REPLIT_COMPATIBILITY_COMPLETE.md for troubleshooting');
}
console.log('='.repeat(50));
