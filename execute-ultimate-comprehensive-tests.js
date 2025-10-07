/**
 * Ultimate Comprehensive Test Execution Script for SMB Social Assistant
 * This script tests EVERY SINGLE ACTION in the application
 * Based on the Ultimate Comprehensive Test Plan v2.0
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

class UltimateTestRunner {
  constructor() {
    this.results = {
      passed: [],
      failed: [],
      skipped: [],
      startTime: new Date(),
      endTime: null,
      totalTests: 0,
      summary: {},
      coverage: {
        auth: { total: 0, passed: 0 },
        business: { total: 0, passed: 0 },
        catalogue: { total: 0, passed: 0 },
        ai: { total: 0, passed: 0 },
        posts: { total: 0, passed: 0 },
        scheduling: { total: 0, passed: 0 },
        analytics: { total: 0, passed: 0 },
        promotion: { total: 0, passed: 0 },
        ui: { total: 0, passed: 0 },
        webhooks: { total: 0, passed: 0 },
        admin: { total: 0, passed: 0 }
      }
    };
    
    this.testSuites = [
      // Phase 1: Infrastructure & Setup (Critical)
      {
        name: 'Database Setup & Migrations',
        file: 'clear-db.js',
        phase: 1,
        category: 'admin',
        critical: true,
        description: 'Initialize database and clear existing data'
      },
      {
        name: 'Database Schema Generation',
        command: 'npx prisma generate',
        phase: 1,
        category: 'admin',
        critical: true,
        description: 'Generate Prisma client and validate schema'
      },
      {
        name: 'Database Push & Sync',
        command: 'npx prisma db push',
        phase: 1,
        category: 'admin',
        critical: true,
        description: 'Sync database schema with Prisma'
      },

      // Phase 2: Authentication & User Management (Critical)
      {
        name: 'Authentication Redirect Flow',
        file: 'test-redirect-flow.js',
        phase: 2,
        category: 'auth',
        critical: true,
        description: 'Test authentication redirects and session handling'
      },

      // Phase 3: Business Onboarding (Critical)
      {
        name: 'Business Onboarding Flow',
        file: 'test-onboarding.js',
        phase: 3,
        category: 'business',
        critical: true,
        description: 'Test complete business profile creation'
      },
      {
        name: 'Complete User Journey',
        file: 'test-complete-journey.js',
        phase: 3,
        category: 'business',
        critical: true,
        description: 'End-to-end user registration to business setup'
      },

      // Phase 4: Catalogue Management (Critical)
      {
        name: 'Excel Upload Preparation',
        file: 'test-excel-upload.js',
        phase: 4,
        category: 'catalogue',
        critical: false,
        description: 'Prepare sample Excel files for testing'
      },
      {
        name: 'Enhanced Excel Upload',
        file: 'test-enhanced-excel-upload.js',
        phase: 4,
        category: 'catalogue',
        critical: true,
        description: 'Test Excel/CSV upload functionality'
      },
      {
        name: 'Embedded Images Processing',
        file: 'test-embedded-images.js',
        phase: 4,
        category: 'catalogue',
        critical: true,
        description: 'Test embedded images in Excel files'
      },
      {
        name: 'Catalogue Functionality',
        file: 'test-catalogue-functionality.js',
        phase: 4,
        category: 'catalogue',
        critical: true,
        description: 'Core catalogue CRUD operations'
      },
      {
        name: 'Catalogue with Business Setup',
        file: 'test-catalogue-with-business-setup.js',
        phase: 4,
        category: 'catalogue',
        critical: true,
        description: 'Catalogue integration with business profiles'
      },
      {
        name: 'Catalogue Error Handling',
        file: 'test-catalogue-error-fix.js',
        phase: 4,
        category: 'catalogue',
        critical: false,
        description: 'Test catalogue error scenarios and fixes'
      },

      // Phase 5: AI Content Generation (Critical)
      {
        name: 'Content Ideas Generation',
        file: 'test-content-ideas-fix.js',
        phase: 5,
        category: 'ai',
        critical: true,
        description: 'Test AI-powered content ideas generation'
      },
      {
        name: 'Basic Personalization',
        file: 'test-personalization.js',
        phase: 5,
        category: 'ai',
        critical: true,
        description: 'Test basic AI personalization features'
      },
      {
        name: 'Enhanced Personalization',
        file: 'test-enhanced-personalization.js',
        phase: 5,
        category: 'ai',
        critical: true,
        description: 'Test advanced personalization algorithms'
      },
      {
        name: 'Super Enhanced Personalization',
        file: 'test-super-enhanced-personalization.js',
        phase: 5,
        category: 'ai',
        critical: false,
        description: 'Test premium personalization features'
      },

      // Phase 6: Post Management (Critical)
      {
        name: 'Posts API Testing',
        file: 'test-posts-api.js',
        phase: 6,
        category: 'posts',
        critical: true,
        description: 'Test posts API endpoints'
      },
      {
        name: 'Posts Bug Fixes',
        file: 'test-posts-fix.js',
        phase: 6,
        category: 'posts',
        critical: true,
        description: 'Validate posts bug fixes'
      },
      {
        name: 'Posts Persistence',
        file: 'test-posts-persistence-fix.js',
        phase: 6,
        category: 'posts',
        critical: true,
        description: 'Test posts data persistence'
      },
      {
        name: 'Post Creation with Product Images',
        file: 'test-post-creation-fix.js',
        phase: 6,
        category: 'posts',
        critical: true,
        description: 'Test post creation with product integration'
      },
      {
        name: 'Dashboard Product Images',
        file: 'test-dashboard-product-images.js',
        phase: 6,
        category: 'posts',
        critical: true,
        description: 'Test product images in dashboard'
      },
      {
        name: 'Product Images Integration',
        file: 'test-product-images-integration.js',
        phase: 6,
        category: 'posts',
        critical: true,
        description: 'Test complete product images workflow'
      },
      {
        name: 'Create Sample Posts',
        file: 'create-sample-posts.js',
        phase: 6,
        category: 'posts',
        critical: false,
        description: 'Generate sample posts for testing'
      },
      {
        name: 'Add Test Posts',
        file: 'add-mitesh-test-posts.js',
        phase: 6,
        category: 'posts',
        critical: false,
        description: 'Add specific test posts'
      },

      // Phase 7: Scheduling System (Critical)
      {
        name: 'Scheduled Posts',
        file: 'test-scheduled-post.js',
        phase: 7,
        category: 'scheduling',
        critical: true,
        description: 'Test post scheduling functionality'
      },
      {
        name: 'Scheduler System',
        file: 'test-scheduler.js',
        phase: 7,
        category: 'scheduling',
        critical: true,
        description: 'Test automated scheduling system'
      },

      // Phase 8: Analytics & Reporting (High Priority)
      {
        name: 'Analytics System',
        file: 'test-analytics.js',
        phase: 8,
        category: 'analytics',
        critical: true,
        description: 'Test analytics tracking and reporting'
      },

      // Phase 9: Promotion & Advertising (High Priority)
      {
        name: 'Promotion System',
        file: 'test-promotion.js',
        phase: 9,
        category: 'promotion',
        critical: true,
        description: 'Test post promotion and advertising'
      },

      // Phase 10: Dashboard & UI (High Priority)
      {
        name: 'Dashboard Functionality',
        file: 'test-dashboard.js',
        phase: 10,
        category: 'ui',
        critical: true,
        description: 'Test dashboard features and navigation'
      },
      {
        name: 'Performance Optimization',
        file: 'test-performance-optimization.js',
        phase: 10,
        category: 'ui',
        critical: false,
        description: 'Test performance optimizations'
      },

      // Phase 11: Debug and Maintenance (Low Priority)
      {
        name: 'Posts Debug',
        file: 'debug-posts-issue.js',
        phase: 11,
        category: 'admin',
        critical: false,
        description: 'Debug posts-related issues'
      },
      {
        name: 'Posts API Debug',
        file: 'debug-posts-api.js',
        phase: 11,
        category: 'admin',
        critical: false,
        description: 'Debug posts API issues'
      },
      {
        name: 'Catalogue Debug',
        file: 'debug-catalogue-error.js',
        phase: 11,
        category: 'admin',
        critical: false,
        description: 'Debug catalogue-related issues'
      }
    ];
    
    this.totalTests = this.testSuites.length;
    this.baseUrl = 'http://localhost:3000';
  }

  async runTest(testSuite) {
    return new Promise((resolve) => {
      console.log(`\n🧪 Running: ${testSuite.name}`);
      console.log(`📁 File: ${testSuite.file || testSuite.command}`);
      console.log(`🔄 Phase: ${testSuite.phase} ${testSuite.critical ? '(Critical)' : '(Optional)'}`);
      console.log(`📝 Description: ${testSuite.description}`);
      
      const startTime = Date.now();
      
      // Handle command vs file execution
      let child;
      if (testSuite.command) {
        const [cmd, ...args] = testSuite.command.split(' ');
        child = spawn(cmd, args, {
          cwd: __dirname,
          stdio: ['pipe', 'pipe', 'pipe'],
          shell: true
        });
      } else {
        child = spawn('node', [testSuite.file], {
          cwd: __dirname,
          stdio: ['pipe', 'pipe', 'pipe']
        });
      }

      let stdout = '';
      let stderr = '';

      child.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      child.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      child.on('close', (code) => {
        const endTime = Date.now();
        const duration = endTime - startTime;
        
        const result = {
          name: testSuite.name,
          file: testSuite.file || testSuite.command,
          phase: testSuite.phase,
          category: testSuite.category,
          critical: testSuite.critical,
          code,
          duration,
          stdout,
          stderr,
          success: code === 0,
          timestamp: new Date().toISOString()
        };

        // Update coverage stats
        this.results.coverage[testSuite.category].total++;
        if (code === 0) {
          this.results.coverage[testSuite.category].passed++;
        }

        if (code === 0) {
          console.log(`✅ PASSED (${duration}ms)`);
          this.results.passed.push(result);
        } else {
          console.log(`❌ FAILED (${duration}ms)`);
          console.log(`Error Code: ${code}`);
          if (stderr) {
            console.log(`Error Output: ${stderr.substring(0, 200)}...`);
          }
          this.results.failed.push(result);
        }

        resolve(result);
      });

      child.on('error', (error) => {
        console.log(`❌ ERROR: ${error.message}`);
        this.results.failed.push({
          name: testSuite.name,
          file: testSuite.file || testSuite.command,
          phase: testSuite.phase,
          category: testSuite.category,
          critical: testSuite.critical,
          error: error.message,
          success: false,
          timestamp: new Date().toISOString()
        });
        resolve(null);
      });

      // Set timeout for long-running tests
      setTimeout(() => {
        child.kill('SIGTERM');
        console.log(`⏰ TIMEOUT: ${testSuite.name}`);
        this.results.failed.push({
          name: testSuite.name,
          file: testSuite.file || testSuite.command,
          phase: testSuite.phase,
          category: testSuite.category,
          critical: testSuite.critical,
          error: 'Test timeout (90s)',
          success: false,
          timestamp: new Date().toISOString()
        });
        resolve(null);
      }, 90000); // 90 second timeout
    });
  }

  async runAllTests() {
    console.log('🚀 Starting Ultimate Comprehensive Test Suite for SMB Social Assistant');
    console.log('='.repeat(80));
    console.log(`📊 Total Tests: ${this.totalTests}`);
    console.log(`🕐 Start Time: ${this.results.startTime.toLocaleString()}`);
    console.log('='.repeat(80));

    // Group tests by phase
    const phases = {};
    this.testSuites.forEach(test => {
      if (!phases[test.phase]) {
        phases[test.phase] = [];
      }
      phases[test.phase].push(test);
    });

    // Run tests phase by phase
    for (const [phaseNum, tests] of Object.entries(phases)) {
      console.log(`\n${'='.repeat(60)}`);
      console.log(`🎯 PHASE ${phaseNum}: ${this.getPhaseDescription(parseInt(phaseNum))}`);
      console.log(`${'='.repeat(60)}`);

      for (const test of tests) {
        await this.runTest(test);
        
        // Small delay between tests
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      // Check if critical tests in this phase failed
      const phaseCriticalFailures = this.results.failed.filter(
        f => f.phase === parseInt(phaseNum) && f.critical
      );

      if (phaseCriticalFailures.length > 0) {
        console.log(`\n⚠️  CRITICAL FAILURES IN PHASE ${phaseNum}:`);
        phaseCriticalFailures.forEach(failure => {
          console.log(`   ❌ ${failure.name}`);
        });
        console.log(`\n🤔 Consider fixing critical issues before proceeding to next phase.`);
      }
    }

    this.results.endTime = new Date();
    this.generateReport();
  }

  getPhaseDescription(phase) {
    const descriptions = {
      1: 'Infrastructure & Setup',
      2: 'Authentication & User Management',
      3: 'Business Onboarding',
      4: 'Catalogue Management',
      5: 'AI Content Generation',
      6: 'Post Management',
      7: 'Scheduling System',
      8: 'Analytics & Reporting',
      9: 'Promotion & Advertising',
      10: 'Dashboard & UI',
      11: 'Debug & Maintenance'
    };
    return descriptions[phase] || 'Unknown Phase';
  }

  generateReport() {
    const duration = this.results.endTime - this.results.startTime;
    const passRate = (this.results.passed.length / this.totalTests * 100).toFixed(1);
    
    console.log('\n' + '🎉'.repeat(20));
    console.log('🎉 ULTIMATE COMPREHENSIVE TEST EXECUTION COMPLETE 🎉');
    console.log('🎉'.repeat(20));

    console.log('\n📊 SUMMARY STATISTICS:');
    console.log(`   Total Tests: ${this.totalTests}`);
    console.log(`   ✅ Passed: ${this.results.passed.length}`);
    console.log(`   ❌ Failed: ${this.results.failed.length}`);
    console.log(`   ⏭️  Skipped: ${this.results.skipped.length}`);
    console.log(`   📈 Pass Rate: ${passRate}%`);
    console.log(`   ⏱️  Total Duration: ${Math.round(duration / 1000)}s`);

    // Critical vs Non-Critical Analysis
    const criticalPassed = this.results.passed.filter(p => p.critical).length;
    const criticalFailed = this.results.failed.filter(f => f.critical).length;
    const criticalTotal = this.testSuites.filter(t => t.critical).length;
    const criticalPassRate = (criticalPassed / criticalTotal * 100).toFixed(1);

    console.log('\n🔥 CRITICAL TESTS ANALYSIS:');
    console.log(`   Critical Tests: ${criticalTotal}`);
    console.log(`   ✅ Critical Passed: ${criticalPassed}`);
    console.log(`   ❌ Critical Failed: ${criticalFailed}`);
    console.log(`   📈 Critical Pass Rate: ${criticalPassRate}%`);

    // Coverage Analysis
    console.log('\n📋 FEATURE COVERAGE ANALYSIS:');
    Object.entries(this.results.coverage).forEach(([category, stats]) => {
      if (stats.total > 0) {
        const categoryPassRate = (stats.passed / stats.total * 100).toFixed(1);
        console.log(`   ${category.toUpperCase()}: ${stats.passed}/${stats.total} (${categoryPassRate}%)`);
      }
    });

    // Phase-wise breakdown
    console.log('\n📋 PHASE-WISE RESULTS:');
    for (let phase = 1; phase <= 11; phase++) {
      const phaseTests = this.testSuites.filter(t => t.phase === phase);
      const phasePassed = this.results.passed.filter(p => p.phase === phase);
      const phaseFailed = this.results.failed.filter(f => f.phase === phase);
      
      if (phaseTests.length > 0) {
        const phasePassRate = (phasePassed.length / phaseTests.length * 100).toFixed(1);
        console.log(`   Phase ${phase}: ${phasePassed.length}/${phaseTests.length} (${phasePassRate}%) - ${this.getPhaseDescription(phase)}`);
      }
    }

    // Failed tests details
    if (this.results.failed.length > 0) {
      console.log('\n❌ FAILED TESTS DETAILS:');
      this.results.failed.forEach((failure, index) => {
        console.log(`   ${index + 1}. ${failure.name} (${failure.file})`);
        if (failure.critical) {
          console.log(`      🔥 CRITICAL FAILURE`);
        }
        if (failure.error) {
          console.log(`      Error: ${failure.error}`);
        }
        if (failure.stderr) {
          console.log(`      Output: ${failure.stderr.substring(0, 100)}...`);
        }
      });
    }

    // Recommendations
    console.log('\n💡 RECOMMENDATIONS:');
    if (criticalFailed > 0) {
      console.log(`   🚨 ${criticalFailed} critical test(s) failed - IMMEDIATE ATTENTION REQUIRED`);
      console.log(`   🔧 Fix critical issues before production deployment`);
    }
    
    if (this.results.failed.length > 0) {
      console.log(`   📝 Review and fix ${this.results.failed.length} failed test(s)`);
      console.log(`   🧪 Re-run tests after fixes`);
    }
    
    if (passRate >= 90) {
      console.log(`   🌟 Excellent pass rate (${passRate}%) - System is stable`);
    } else if (passRate >= 75) {
      console.log(`   ⚠️  Good pass rate (${passRate}%) - Minor issues to address`);
    } else {
      console.log(`   🚨 Low pass rate (${passRate}%) - Significant issues need attention`);
    }

    // Generate detailed report file
    this.saveDetailedReport();

    // Final verdict
    console.log('\n' + '='.repeat(60));
    if (criticalFailed === 0 && passRate >= 80) {
      console.log('🎯 VERDICT: READY FOR PRODUCTION');
      console.log('✅ All critical tests passed');
      console.log('✅ Pass rate meets minimum threshold');
      console.log('🚀 System is ready for deployment');
    } else if (criticalFailed === 0) {
      console.log('🎯 VERDICT: READY WITH MINOR FIXES');
      console.log('✅ All critical tests passed');
      console.log('⚠️  Some non-critical issues to address');
      console.log('🔧 Fix minor issues before deployment');
    } else {
      console.log('🎯 VERDICT: NOT READY FOR PRODUCTION');
      console.log('❌ Critical test failures detected');
      console.log('🚨 MUST fix critical issues before deployment');
    }
    console.log('='.repeat(60));
  }

  saveDetailedReport() {
    const reportData = {
      summary: {
        totalTests: this.totalTests,
        passed: this.results.passed.length,
        failed: this.results.failed.length,
        skipped: this.results.skipped.length,
        passRate: (this.results.passed.length / this.totalTests * 100).toFixed(1),
        startTime: this.results.startTime.toISOString(),
        endTime: this.results.endTime.toISOString(),
        duration: this.results.endTime - this.results.startTime
      },
      coverage: this.results.coverage,
      results: {
        passed: this.results.passed,
        failed: this.results.failed,
        skipped: this.results.skipped
      },
      recommendations: this.generateRecommendations()
    };

    const reportPath = path.join(__dirname, 'ULTIMATE_TEST_EXECUTION_REPORT.json');
    fs.writeFileSync(reportPath, JSON.stringify(reportData, null, 2));
    
    console.log(`\n📄 Detailed report saved: ${reportPath}`);
  }

  generateRecommendations() {
    const recommendations = [];
    
    if (this.results.failed.filter(f => f.critical).length > 0) {
      recommendations.push({
        priority: 'CRITICAL',
        message: 'Fix critical test failures before production deployment',
        action: 'Review failed critical tests and implement fixes'
      });
    }
    
    if (this.results.failed.length > 0) {
      recommendations.push({
        priority: 'HIGH',
        message: `Address ${this.results.failed.length} failed test(s)`,
        action: 'Review error messages and implement fixes'
      });
    }
    
    const passRate = (this.results.passed.length / this.totalTests * 100);
    if (passRate < 90) {
      recommendations.push({
        priority: 'MEDIUM',
        message: 'Improve test pass rate',
        action: 'Investigate and fix failing tests to achieve >90% pass rate'
      });
    }
    
    return recommendations;
  }
}

// Run the ultimate comprehensive test suite
const runner = new UltimateTestRunner();
runner.runAllTests().catch(error => {
  console.error('❌ Ultimate test runner failed:', error);
  process.exit(1);
});
