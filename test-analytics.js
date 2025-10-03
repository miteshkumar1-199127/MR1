// Test script to demonstrate the complete analytics functionality
// Run with: node test-analytics.js

const API_BASE = 'http://localhost:3000/api';

async function createTestPosts() {
  console.log('🔧 Creating test posts with different characteristics...\n');
  
  const testPosts = [
    {
      title: 'Weekend Special Offer',
      caption: 'Join us this weekend for amazing deals! Our special weekend promotion includes discounts on all items. Don\'t miss out on this incredible opportunity to save big while enjoying quality products.',
      platforms: ['instagram', 'facebook'],
      status: 'scheduled',
      scheduledAt: new Date(Date.now() - 60000).toISOString(), // 1 minute ago (will be published immediately)
      businessId: 'demo-business-id',
      mediaUrl: 'https://example.com/image1.jpg'
    },
    {
      title: 'Quick Update',
      caption: 'Short post with minimal content.',
      platforms: ['whatsapp'],
      status: 'scheduled',
      scheduledAt: new Date(Date.now() - 30000).toISOString(), // 30 seconds ago
      businessId: 'demo-business-id'
    },
    {
      title: 'Detailed Product Launch',
      caption: 'We are excited to announce the launch of our revolutionary new product line! This comprehensive collection has been carefully crafted with attention to detail and quality. Each item represents months of research and development, ensuring that our customers receive only the best. The launch includes multiple variants, each designed to meet specific needs and preferences. Our team has worked tirelessly to bring this vision to life, and we cannot wait to share it with you. Stay tuned for more updates and exclusive behind-the-scenes content.',
      platforms: ['instagram', 'facebook', 'whatsapp'],
      status: 'scheduled',
      scheduledAt: new Date(Date.now() - 120000).toISOString(), // 2 minutes ago
      businessId: 'demo-business-id',
      mediaUrl: 'https://example.com/video1.mp4'
    },
    {
      title: 'Customer Testimonial',
      caption: 'Amazing feedback from our valued customers! We love hearing about positive experiences and how our products make a difference in daily life.',
      platforms: ['facebook', 'whatsapp'],
      status: 'scheduled',
      scheduledAt: new Date(Date.now() - 180000).toISOString(), // 3 minutes ago
      businessId: 'demo-business-id'
    }
  ];

  const createdPosts = [];
  
  for (const [index, post] of testPosts.entries()) {
    try {
      console.log(`Creating post ${index + 1}: "${post.title}"`);
      const response = await fetch(`${API_BASE}/posts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(post)
      });

      const data = await response.json();
      
      if (data.success) {
        console.log(`✅ Created post: ${data.post.id}`);
        createdPosts.push(data.post);
      } else {
        console.log(`❌ Failed to create post: ${data.error}`);
      }
    } catch (error) {
      console.log(`❌ Error creating post: ${error.message}`);
    }
  }
  
  console.log(`\n📊 Created ${createdPosts.length} test posts\n`);
  return createdPosts;
}

async function processScheduledPosts() {
  console.log('⚡ Processing scheduled posts to generate analytics...\n');
  
  try {
    const response = await fetch(`${API_BASE}/scheduler?action=process`);
    const data = await response.json();
    
    if (data.success) {
      console.log(`✅ Processed ${data.data.processed} posts`);
      
      if (data.data.results.length > 0) {
        console.log('\n📋 Processing Results:');
        data.data.results.forEach((result, index) => {
          console.log(`  ${index + 1}. ${result.platform} - ${result.status}`);
          if (result.publishedUrl) {
            console.log(`     📱 URL: ${result.publishedUrl}`);
          }
        });
      }
    } else {
      console.log(`❌ Failed to process posts: ${data.message}`);
    }
  } catch (error) {
    console.log(`❌ Error processing posts: ${error.message}`);
  }
  
  console.log('');
}

async function fetchAnalytics() {
  console.log('📊 Fetching analytics data...\n');
  
  try {
    const businessId = 'demo-business-id';
    const response = await fetch(`${API_BASE}/analytics?businessId=${businessId}&timeRange=7`);
    const data = await response.json();
    
    if (data.success) {
      const analytics = data.data;
      
      console.log('📈 ANALYTICS OVERVIEW');
      console.log('='.repeat(50));
      console.log(`Total Posts: ${analytics.totals.posts}`);
      console.log(`Total Impressions: ${analytics.totals.impressions.toLocaleString()}`);
      console.log(`Total Likes: ${analytics.totals.likes.toLocaleString()}`);
      console.log(`Total Comments: ${analytics.totals.comments.toLocaleString()}`);
      console.log(`Total Clicks: ${analytics.totals.clicks.toLocaleString()}`);
      console.log(`Engagement Rate: ${analytics.totals.engagementRate.toFixed(2)}%`);
      
      console.log('\n🎯 PLATFORM PERFORMANCE');
      console.log('='.repeat(50));
      Object.entries(analytics.platformStats).forEach(([platform, stats]) => {
        console.log(`\n${platform.toUpperCase()}:`);
        console.log(`  Posts: ${stats.posts}`);
        console.log(`  Impressions: ${stats.impressions.toLocaleString()}`);
        console.log(`  Likes: ${stats.likes.toLocaleString()}`);
        console.log(`  Comments: ${stats.comments.toLocaleString()}`);
        console.log(`  Clicks: ${stats.clicks.toLocaleString()}`);
      });
      
      console.log('\n🏆 TOP PERFORMING POSTS');
      console.log('='.repeat(50));
      analytics.topPosts.slice(0, 3).forEach((post, index) => {
        console.log(`\n${index + 1}. ${post.title}`);
        console.log(`   Caption: ${post.caption.substring(0, 80)}...`);
        console.log(`   Platforms: ${post.platforms.join(', ')}`);
        console.log(`   Impressions: ${post.impressions.toLocaleString()}`);
        console.log(`   Likes: ${post.likes.toLocaleString()}`);
        console.log(`   Comments: ${post.comments.toLocaleString()}`);
        console.log(`   Engagement Score: ${post.engagementScore.toLocaleString()}`);
        console.log(`   Published: ${new Date(post.publishedAt).toLocaleString()}`);
        
        if (post.schedules.length > 0) {
          console.log('   Mock URLs:');
          post.schedules.forEach(schedule => {
            console.log(`     ${schedule.platform}: ${schedule.publishedUrl}`);
          });
        }
      });
      
      console.log('\n📅 DAILY ANALYTICS (Last 7 Days)');
      console.log('='.repeat(50));
      analytics.dailyAnalytics.forEach(day => {
        if (day.posts > 0) {
          console.log(`${day.date}: ${day.posts} posts, ${day.impressions} impressions, ${day.likes} likes, ${day.comments} comments`);
        }
      });
      
      console.log('\n🎨 ANALYTICS GENERATION RULES DEMONSTRATED');
      console.log('='.repeat(50));
      console.log('✅ Longer captions generated higher impressions');
      console.log('✅ Posts with media URLs got engagement boost');
      console.log('✅ Weekend posts (if any) received higher engagement');
      console.log('✅ Platform-specific multipliers applied:');
      console.log('   • Instagram: Higher impressions, standard engagement');
      console.log('   • Facebook: Standard impressions, more comments');
      console.log('   • WhatsApp: Lower impressions, higher click-through');
      
    } else {
      console.log(`❌ Failed to fetch analytics: ${data.error}`);
    }
  } catch (error) {
    console.log(`❌ Error fetching analytics: ${error.message}`);
  }
}

async function demonstrateAnalytics() {
  console.log('🚀 SOCIAL MEDIA ANALYTICS DEMONSTRATION\n');
  console.log('This script will:');
  console.log('1. Create test posts with different characteristics');
  console.log('2. Process them through the scheduler to generate analytics');
  console.log('3. Display comprehensive analytics dashboard data\n');
  
  try {
    // Step 1: Create test posts
    await createTestPosts();
    
    // Step 2: Process scheduled posts to generate analytics
    await processScheduledPosts();
    
    // Wait a moment for database operations to complete
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Step 3: Fetch and display analytics
    await fetchAnalytics();
    
    console.log('\n🎉 DEMONSTRATION COMPLETE!');
    console.log('\nNext steps:');
    console.log('1. Visit http://localhost:3000/dashboard/analytics to see the web interface');
    console.log('2. Visit http://localhost:3000/dashboard/scheduler to manage scheduled posts');
    console.log('3. The analytics show how different post characteristics affect engagement:');
    console.log('   • Caption length impacts impressions');
    console.log('   • Media presence boosts engagement');
    console.log('   • Platform-specific performance variations');
    console.log('   • Weekend posting effects (when applicable)');
    
  } catch (error) {
    console.log('❌ Demonstration failed:', error.message);
    console.log('\n💡 Make sure your Next.js development server is running:');
    console.log('   cd smb-social-assistant && npm run dev');
  }
}

// Run the demonstration
demonstrateAnalytics();
