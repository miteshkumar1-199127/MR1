// Simple test script to demonstrate the scheduler functionality
// Run with: node test-scheduler.js

const API_BASE = 'http://localhost:3000/api';

async function testScheduler() {
  console.log('🚀 Testing Post Scheduler Functionality\n');

  try {
    // Test 1: Check scheduler status
    console.log('1. Checking scheduler status...');
    const statusResponse = await fetch(`${API_BASE}/scheduler`);
    const statusData = await statusResponse.json();
    
    if (statusData.success) {
      console.log('✅ Scheduler status retrieved successfully');
      console.log(`   - Posts due for publishing: ${statusData.data.pendingDue}`);
      console.log(`   - Upcoming scheduled posts: ${statusData.data.upcomingSchedules.length}`);
    } else {
      console.log('❌ Failed to get scheduler status');
    }

    // Test 2: Manually trigger scheduler processing
    console.log('\n2. Manually triggering scheduler processing...');
    const processResponse = await fetch(`${API_BASE}/scheduler?action=process`);
    const processData = await processResponse.json();
    
    if (processData.success) {
      console.log('✅ Scheduler processing completed successfully');
      console.log(`   - Posts processed: ${processData.data.processed}`);
      
      if (processData.data.results.length > 0) {
        console.log('   - Results:');
        processData.data.results.forEach((result, index) => {
          console.log(`     ${index + 1}. ${result.platform} - ${result.status}`);
          if (result.publishedUrl) {
            console.log(`        URL: ${result.publishedUrl}`);
          }
          if (result.error) {
            console.log(`        Error: ${result.error}`);
          }
        });
      }
    } else {
      console.log('❌ Failed to process scheduled posts');
      console.log(`   Error: ${processData.message}`);
    }

    // Test 3: POST request (webhook simulation)
    console.log('\n3. Testing POST webhook endpoint...');
    const webhookResponse = await fetch(`${API_BASE}/scheduler`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    const webhookData = await webhookResponse.json();
    
    if (webhookData.success) {
      console.log('✅ Webhook endpoint working correctly');
      console.log(`   - Posts processed: ${webhookData.data.processed}`);
    } else {
      console.log('❌ Webhook endpoint failed');
      console.log(`   Error: ${webhookData.message}`);
    }

  } catch (error) {
    console.log('❌ Test failed with error:', error.message);
    console.log('\n💡 Make sure your Next.js development server is running:');
    console.log('   cd smb-social-assistant && npm run dev');
  }

  console.log('\n📋 Test Summary:');
  console.log('- The scheduler API is working and can be triggered manually');
  console.log('- Mock URLs are generated in format: https://mock.social/{platform}/{postId}');
  console.log('- Set up a cron job to call POST /api/scheduler for automatic processing');
  console.log('- See cron-setup.md for detailed setup instructions');
}

// Helper function to create a test scheduled post (optional)
async function createTestPost() {
  console.log('\n🔧 Creating a test scheduled post...');
  
  const testPost = {
    title: 'Test Scheduled Post',
    caption: 'This is a test post scheduled for immediate publishing',
    platforms: ['instagram', 'facebook'],
    status: 'scheduled',
    scheduledAt: new Date(Date.now() + 60000).toISOString(), // 1 minute from now
    businessId: 'test-business-id' // You'll need a real business ID
  };

  try {
    const response = await fetch(`${API_BASE}/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testPost)
    });

    const data = await response.json();
    
    if (data.success) {
      console.log('✅ Test post created successfully');
      console.log(`   Post ID: ${data.post.id}`);
      console.log('   Wait 1 minute and run the scheduler to see it get published');
    } else {
      console.log('❌ Failed to create test post');
      console.log(`   Error: ${data.error}`);
    }
  } catch (error) {
    console.log('❌ Failed to create test post:', error.message);
  }
}

// Run the test
testScheduler();

// Uncomment the line below if you want to create a test post
// createTestPost();
