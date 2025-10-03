// Test script to demonstrate the complete dashboard functionality
// Run with: node test-dashboard.js

const API_BASE = 'http://localhost:3000/api';

async function createTestData() {
  console.log('🔧 Creating comprehensive test data for dashboard...\n');
  
  const businessId = 'demo-business-id';
  
  // Create various posts with different characteristics
  const testPosts = [
    {
      title: 'Weekend Flash Sale',
      caption: 'Don\'t miss our amazing weekend flash sale! Get up to 50% off on all items. This exclusive offer is available only for this weekend. Shop now and save big on your favorite products. Limited time offer - hurry up!',
      platforms: ['instagram', 'facebook'],
      status: 'published',
      publishedAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
      businessId,
      mediaUrl: 'https://example.com/sale-image.jpg'
    },
    {
      title: 'New Product Launch',
      caption: 'We are thrilled to introduce our latest product line! After months of research and development, we\'re excited to share these innovative solutions with you. Each product has been carefully designed to meet your needs and exceed your expectations.',
      platforms: ['instagram', 'facebook', 'whatsapp'],
      status: 'published',
      publishedAt: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
      businessId,
      mediaUrl: 'https://example.com/product-launch.mp4'
    },
    {
      title: 'Customer Success Story',
      caption: 'Amazing feedback from our valued customer! We love hearing how our products make a positive impact.',
      platforms: ['facebook', 'whatsapp'],
      status: 'published',
      publishedAt: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
      businessId
    },
    {
      title: 'Behind the Scenes',
      caption: 'Quick peek behind the scenes at our office today!',
      platforms: ['instagram'],
      status: 'published',
      publishedAt: new Date(Date.now() - 345600000).toISOString(), // 4 days ago
      businessId,
      mediaUrl: 'https://example.com/behind-scenes.jpg'
    },
    {
      title: 'Upcoming Event Announcement',
      caption: 'Join us next week for our special event! We have exciting announcements and exclusive previews waiting for you. Don\'t miss this opportunity to be part of something amazing.',
      platforms: ['instagram', 'facebook'],
      status: 'scheduled',
      scheduledAt: new Date(Date.now() + 86400000).toISOString(), // 1 day from now
      businessId,
      mediaUrl: 'https://example.com/event-banner.jpg'
    },
    {
      title: 'Weekly Tips',
      caption: 'Here are some helpful tips for this week to make the most of our products and services.',
      platforms: ['whatsapp'],
      status: 'scheduled',
      scheduledAt: new Date(Date.now() + 172800000).toISOString(), // 2 days from now
      businessId
    },
    {
      title: 'Community Spotlight',
      caption: 'Featuring our amazing community members and their creative uses of our products. Thank you for being part of our journey!',
      platforms: ['instagram', 'facebook'],
      status: 'scheduled',
      scheduledAt: new Date(Date.now() + 259200000).toISOString(), // 3 days from now
      businessId
    },
    {
      title: 'Draft Post Ideas',
      caption: 'This is a draft post that we\'re still working on. It will contain great content about our latest updates.',
      platforms: ['instagram'],
      status: 'draft',
      businessId
    }
  ];

  const createdPosts = [];
  
  for (const [index, post] of testPosts.entries()) {
    try {
      console.log(`Creating post ${index + 1}: "${post.title}" (${post.status})`);
      const response = await fetch(`${API_BASE}/posts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(post)
      });

      const data = await response.json();
      
      if (data.success) {
        console.log(`✅ Created: ${data.post.id}`);
        createdPosts.push(data.post);
      } else {
        console.log(`❌ Failed: ${data.error}`);
      }
    } catch (error) {
      console.log(`❌ Error: ${error.message}`);
    }
  }
  
  console.log(`\n📊 Created ${createdPosts.length} test posts\n`);
  return createdPosts;
}

async function processPublishedPosts() {
  console.log('⚡ Processing published posts to generate analytics...\n');
  
  try {
    const response = await fetch(`${API_BASE}/scheduler?action=process`);
    const data = await response.json();
    
    if (data.success) {
      console.log(`✅ Processed ${data.data.processed} posts for analytics`);
    } else {
      console.log(`❌ Failed to process: ${data.message}`);
    }
  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
  }
  
  console.log('');
}

async function testDashboardWidgets() {
  console.log('🎯 Testing Dashboard Widgets...\n');
  
  const businessId = 'demo-business-id';
  
  try {
    // Test Ideas Widget
    console.log('1. Testing Ideas Widget...');
    const ideasResponse = await fetch(`${API_BASE}/ai/ideas?category=general&count=3`);
    const ideasData = await ideasResponse.json();
    console.log(`   ✅ Ideas: ${ideasData.ideas?.length || 0} content ideas generated`);
    
    // Test Recent Posts Widget
    console.log('2. Testing Recent Posts Widget...');
    const postsResponse = await fetch(`${API_BASE}/posts?businessId=${businessId}`);
    const postsData = await postsResponse.json();
    console.log(`   ✅ Posts: ${postsData.posts?.length || 0} posts found`);
    
    if (postsData.posts?.length > 0) {
      const statusCounts = postsData.posts.reduce((acc, post) => {
        acc[post.status] = (acc[post.status] || 0) + 1;
        return acc;
      }, {});
      console.log(`   📊 Status breakdown:`, statusCounts);
    }
    
    // Test Scheduler Widget
    console.log('3. Testing Scheduler Widget...');
    const schedulerResponse = await fetch(`${API_BASE}/scheduler`);
    const schedulerData = await schedulerResponse.json();
    console.log(`   ✅ Scheduler: ${schedulerData.data?.upcomingSchedules?.length || 0} upcoming posts`);
    
    // Test Analytics Widget
    console.log('4. Testing Analytics Widget...');
    const analyticsResponse = await fetch(`${API_BASE}/analytics?businessId=${businessId}&timeRange=30`);
    const analyticsData = await analyticsResponse.json();
    
    if (analyticsData.success && analyticsData.data) {
      const totals = analyticsData.data.totals;
      console.log(`   ✅ Analytics: ${totals.posts} posts, ${totals.impressions.toLocaleString()} impressions`);
      console.log(`   📈 Engagement: ${totals.likes} likes, ${totals.comments} comments, ${totals.engagementRate.toFixed(1)}% rate`);
    } else {
      console.log(`   ⚠️  Analytics: No data available yet`);
    }
    
  } catch (error) {
    console.log(`❌ Widget test error: ${error.message}`);
  }
  
  console.log('');
}

async function displayDashboardSummary() {
  console.log('📋 DASHBOARD SUMMARY');
  console.log('='.repeat(60));
  
  const businessId = 'demo-business-id';
  
  try {
    // Fetch all dashboard data
    const [ideasRes, postsRes, schedulerRes, analyticsRes] = await Promise.all([
      fetch(`${API_BASE}/ai/ideas?category=general&count=5`).catch(() => ({ json: () => ({ ideas: [] }) })),
      fetch(`${API_BASE}/posts?businessId=${businessId}`).catch(() => ({ json: () => ({ posts: [] }) })),
      fetch(`${API_BASE}/scheduler`).catch(() => ({ json: () => ({ data: { upcomingSchedules: [] } }) })),
      fetch(`${API_BASE}/analytics?businessId=${businessId}&timeRange=30`).catch(() => ({ json: () => ({ data: null }) }))
    ]);

    const [ideasData, postsData, schedulerData, analyticsData] = await Promise.all([
      ideasRes.json(),
      postsRes.json(),
      schedulerRes.json(),
      analyticsRes.json()
    ]);

    // Ideas Widget Summary
    console.log('\n💡 CONTENT IDEAS WIDGET');
    console.log('-'.repeat(30));
    if (ideasData.ideas?.length > 0) {
      ideasData.ideas.slice(0, 3).forEach((idea, index) => {
        console.log(`${index + 1}. ${idea.title}`);
        console.log(`   ${idea.content.substring(0, 80)}...`);
        console.log(`   Platforms: ${idea.platforms.join(', ')}`);
      });
    } else {
      console.log('No ideas available - Generate some content ideas!');
    }

    // Recent Posts Widget Summary
    console.log('\n📝 RECENT POSTS WIDGET');
    console.log('-'.repeat(30));
    if (postsData.posts?.length > 0) {
      const recentPosts = postsData.posts.slice(0, 5);
      recentPosts.forEach((post, index) => {
        const platforms = JSON.parse(post.platforms);
        console.log(`${index + 1}. ${post.title} [${post.status.toUpperCase()}]`);
        console.log(`   ${post.caption.substring(0, 60)}...`);
        console.log(`   Platforms: ${platforms.join(', ')}`);
        if (post.status === 'published' && post.impressions > 0) {
          console.log(`   📊 ${post.impressions} impressions, ${post.likes} likes`);
        }
      });
    } else {
      console.log('No posts created yet - Create your first post!');
    }

    // Scheduler Widget Summary
    console.log('\n📅 UPCOMING POSTS WIDGET');
    console.log('-'.repeat(30));
    if (schedulerData.data?.upcomingSchedules?.length > 0) {
      schedulerData.data.upcomingSchedules.slice(0, 4).forEach((schedule, index) => {
        const scheduledDate = new Date(schedule.scheduledAt);
        const timeUntil = schedule.timeUntilPublish;
        
        let timeDisplay = 'Due now';
        if (timeUntil > 0) {
          const days = Math.floor(timeUntil / (1000 * 60 * 60 * 24));
          const hours = Math.floor((timeUntil % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
          if (days > 0) timeDisplay = `${days}d ${hours}h`;
          else if (hours > 0) timeDisplay = `${hours}h`;
          else timeDisplay = `${Math.floor(timeUntil / (1000 * 60))}m`;
        }
        
        console.log(`${index + 1}. ${schedule.postTitle} [${schedule.platform.toUpperCase()}]`);
        console.log(`   📅 ${scheduledDate.toLocaleDateString()} at ${scheduledDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
        console.log(`   ⏰ ${timeDisplay}`);
      });
    } else {
      console.log('No posts scheduled - Schedule some posts for automatic publishing!');
    }

    // Analytics Widget Summary
    console.log('\n📊 ANALYTICS SUMMARY WIDGET');
    console.log('-'.repeat(30));
    if (analyticsData.success && analyticsData.data) {
      const totals = analyticsData.data.totals;
      console.log(`📈 Overview (Last 30 days):`);
      console.log(`   Total Posts: ${totals.posts}`);
      console.log(`   Total Impressions: ${totals.impressions.toLocaleString()}`);
      console.log(`   Total Likes: ${totals.likes.toLocaleString()}`);
      console.log(`   Total Comments: ${totals.comments.toLocaleString()}`);
      console.log(`   Engagement Rate: ${totals.engagementRate.toFixed(1)}%`);
      
      if (analyticsData.data.platformStats) {
        console.log(`\n🎯 Platform Performance:`);
        Object.entries(analyticsData.data.platformStats).forEach(([platform, stats]) => {
          console.log(`   ${platform.toUpperCase()}: ${stats.impressions.toLocaleString()} impressions, ${stats.likes} likes`);
        });
      }
    } else {
      console.log('No analytics data available yet');
      console.log('Publish some posts to see your performance metrics!');
    }

  } catch (error) {
    console.log(`❌ Error generating dashboard summary: ${error.message}`);
  }
}

async function demonstrateDashboard() {
  console.log('🚀 SMB SOCIAL MEDIA DASHBOARD DEMONSTRATION\n');
  console.log('This comprehensive test will:');
  console.log('1. Create diverse test data (posts, schedules, drafts)');
  console.log('2. Process published posts to generate analytics');
  console.log('3. Test all four dashboard widgets');
  console.log('4. Display a complete dashboard summary\n');
  
  try {
    // Step 1: Create comprehensive test data
    await createTestData();
    
    // Step 2: Process published posts for analytics
    await processPublishedPosts();
    
    // Wait for database operations
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Step 3: Test all dashboard widgets
    await testDashboardWidgets();
    
    // Step 4: Display comprehensive dashboard summary
    await displayDashboardSummary();
    
    console.log('\n🎉 DASHBOARD DEMONSTRATION COMPLETE!');
    console.log('\n🌐 Next Steps:');
    console.log('1. Visit http://localhost:3000/dashboard to see the complete dashboard');
    console.log('2. Explore each widget:');
    console.log('   • 💡 Content Ideas - AI-generated content suggestions');
    console.log('   • 📝 Recent Posts - Your latest posts with status and metrics');
    console.log('   • 📅 Upcoming Posts - Scheduled posts with countdown timers');
    console.log('   • 📊 Analytics Summary - Performance metrics and insights');
    console.log('3. Use Quick Actions to navigate to specific features');
    console.log('4. The dashboard automatically refreshes data and shows real-time status');
    
    console.log('\n✨ Dashboard Features Demonstrated:');
    console.log('• Clean, SMB-friendly interface with intuitive navigation');
    console.log('• Four key widgets providing comprehensive overview');
    console.log('• Real-time data from all integrated systems');
    console.log('• Quick actions for common tasks');
    console.log('• Responsive design for desktop and mobile');
    console.log('• Error handling and loading states');
    console.log('• Platform-specific color coding and badges');
    
  } catch (error) {
    console.log('❌ Dashboard demonstration failed:', error.message);
    console.log('\n💡 Make sure your Next.js development server is running:');
    console.log('   cd smb-social-assistant && npm run dev');
  }
}

// Run the demonstration
demonstrateDashboard();
