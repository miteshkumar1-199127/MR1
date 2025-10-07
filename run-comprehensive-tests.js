/**
 * Comprehensive Test Execution Script for SMB Social Assistant
 * This script runs all test cases systematically and generates a detailed report
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

class TestRunner {
  constructor() {
    this.results = {
      passed: [],
      failed: [],
      skipped: [],
      startTime: new Date(),
      endTime: null,
      totalTests: 0,
      summary: {}
    };
    
    this.testFiles = [
      // Phase 1: Database and Core Infrastructure
      { name: 'Database Setup', file: 'clear-db.js', phase: 1, critical: true },
      { name: 'Sample Data Creation', file: 'create-sample-posts.js', phase: 1, critical: false },
      
      // Phase 2: Business Onboarding
      { name: 'Business Onboarding', file: 'test-onboarding.js', phase: 2, critical: true },
      { name: 'Business Registration Flow', file: 'test-complete-journey.js', phase: 2, critical: true },
      
      // Phase 3: Catalogue Management
      { name: 'Excel Upload Preparation', file: 'test-excel-upload.js', phase: 3, critical: false },
      { name: 'Catalogue Functionality', file: 'test-catalogue-functionality.js', phase: 3, critical: true },
      { name: 'Enhanced Excel Upload', file: 'test-enhanced-excel-upload.js', phase: 3, critical: true },
      { name: 'Catalogue with Business Setup', file: 'test-catalogue-with-business-setup.js', phase: 3, critical: true },
      { name: 'Catalogue Bug Fixes', file: 'test-catalogue-fix.js', phase: 3, critical: false },
      
      // Phase 4: AI Content Generation
      { name: 'Content Ideas Generation', file: 'test-content-ideas-fix.js', phase: 4, critical: true },
      { name: 'Basic Personalization', file: 'test-personalization.js', phase: 4, critical: true },
      { name: 'Enhanced Personalization', file: 'test-enhanced-personalization.js', phase: 4, critical: true },
      { name: 'Super Enhanced Personalization', file: 'test-super-enhanced-personalization.js', phase: 4, critical: false },
      
      // Phase 5: Post Management
      { name: 'Posts API Testing', file: 'test-posts-api.js', phase: 5, critical: true },
      { name: 'Posts Bug Fixes', file: 'test-posts-fix.js', phase: 5, critical: true },
      { name: 'Add Test Posts', file: 'add-mitesh-test-posts.js', phase: 5, critical: false },
      
      // Phase 6: Scheduling
      { name: 'Scheduled Posts', file: 'test-scheduled-post.js', phase: 6, critical: true },
      { name: 'Scheduler System', file: 'test-scheduler.js', phase: 6, critical: true },
      
      // Phase 7: Analytics and Promotion
      { name: 'Analytics System', file: 'test-analytics.js', phase: 7, critical: true },
      { name: 'Promotion System', file: 'test-promotion.js', phase: 7, critical: true },
      
      // Phase 8: Dashboard and UI
      { name: 'Dashboard Functionality', file: 'test-dashboard.js', phase: 8, critical: true },
      { name: 'Authentication Redirects', file: 'test-redirect-flow.js', phase: 8, critical: true },
      
      // Phase 9: Debug and Maintenance
      { name: 'Posts Debug', file: 'debug-posts-issue.js', phase: 9, critical: false },
      { name: 'Posts API Debug', file: 'debug-posts-api.js', phase: 9, critical: false }
    ];
    
    this.totalTests = this.testFiles.length;
  }

  async runTest(testFile) {
    return new Promise((resolve) => {
      console.log(`\n🧪 Running: ${testFile.name}`);
      console.log(`📁 File: ${testFile.file}`);
      console.log(`🔄 Phase: ${testFile.phase} ${testFile.critical ? '(Critical)' : '(Optional)'}`);
      
      const startTime = Date.now();
      const child = spawn('node', [testFile.file], {
        cwd: __dirname,
        stdio: ['pipe', 'pipe', 'pipe']
      });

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
          name: testFile.name,
          file: testFile.file,
          phase: testFile.phase,
          critical: testFile.critical,
          code,
          duration,
          stdout,
          stderr,
          success: code === 0,
          timestamp: new Date().toISOString()
        };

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
          name: testFile.name,
          file: testFile.file,
          phase: testFile.phase,
          critical: testFile.critical,
          error: error.message,
          success: false,
          timestamp: new Date().toISOString()
        });
        resolve(null);
      });

      // Set timeout for long-running tests
      setTimeout(() => {
        child.kill('SIGTERM');
        console.log(`⏰ TIMEOUT: ${testFile.name}`);
        this.results.failed.push({
          name: testFile.name,
          file: testFile.file,
          phase: testFile.phase,
          critical: testFile.critical,
          error: 'Test timeout (60s)',
          success: false,
          timestamp: new Date().toISOString()
        });
        resolve(null);
      }, 60000); // 60 second timeout
    });
  }

  async runAllTests() {
    console.log('🚀 Starting Comprehensive Test Suite for SMB Social Assistant');
    console.log('=' .repeat(80));
    console.log(`📊 Total Tests: ${this.totalTests}`);
    console.log(`🕐 Start Time: ${this.results.startTime.toLocaleString()}`);
    console.log('=' .repeat(80));

    // Group tests by phase
    const phases = {};
    this.testFiles.forEach(test => {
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
      1: 'Database and Core Infrastructure',
      2: 'Business Onboarding',
      3: 'Catalogue Management',
      4: 'AI Content Generation',
      5: 'Post Management',
      6: 'Scheduling',
      7: 'Analytics and Promotion',
      8: 'Dashboard and UI',
      9: 'Debug and Maintenance'
    };
    return descriptions[phase] || 'Unknown Phase';
  }

  generateReport() {
    const duration = this.results.endTime - this.results.startTime;
    const passRate = (this.results.passed.length / this.totalTests * 100).toFixed(1);
    
    console.log('\n' + '🎉'.repeat(20));
    console.log('🎉 COMPREHENSIVE TEST EXECUTION COMPLETE 🎉');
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
    const criticalTotal = this.testFiles.filter(t => t.critical).length;
    const criticalPassRate = (criticalPassed / criticalTotal * 100).toFixed(1);

    console.log('\n🔥 CRITICAL TESTS ANALYSIS:');
    console.log(`   Critical Tests: ${criticalTotal}`);
    console.log(`   ✅ Critical Passed: ${criticalPassed}`);
    console.log(`   ❌ Critical Failed: ${criticalFailed}`);
    console.log(`   📈 Critical Pass Rate: ${criticalPassRate}%`);

    // Phase-wise breakdown
    console.log('\n📋 PHASE-WISE RESULTS:');
    for (let phase = 1; phase <= 9; phase++) {
      const phaseTests = this.testFiles.filter(t => t.phase === phase);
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
      results: {
        passed: this.results.passed,
        failed: this.results.failed,
        skipped: this.results.skipped
      },
      recommendations: this.generateRecommendations()
    };

    const reportPath = path.join(__dirname, 'TEST_EXECUTION_REPORT.json');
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

// Run the comprehensive test suite
const runner = new TestRunner();
runner.runAllTests().catch(error => {
  console.error('❌ Test runner failed:', error);
  process.exit(1);
});
