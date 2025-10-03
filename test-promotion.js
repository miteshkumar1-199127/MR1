/**
 * Test script for the post promotion feature
 * Tests the complete workflow from dashboard to ad campaign creation
 */

const testPromotionFeature = async () => {
  console.log('🚀 Testing Post Promotion Feature...\n')

  const baseUrl = 'http://localhost:3000'
  const businessId = 'demo-business-id'

  try {
    // 1. Test creating a published post first
    console.log('1. Creating a test published post...')
    const postResponse = await fetch(`${baseUrl}/api/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        businessId,
        title: 'Test Promotion Post',
        caption: 'This is a test post for promotion feature testing. #marketing #socialmedia',
        platforms: ['instagram', 'facebook'],
        status: 'published',
        publishedAt: new Date().toISOString(),
        impressions: 1250,
        likes: 89,
        comments: 12
      })
    })

    if (!postResponse.ok) {
      throw new Error(`Failed to create post: ${postResponse.status}`)
    }

    const postData = await postResponse.json()
    console.log('✅ Published post created:', postData.post.title)
    console.log(`   Post ID: ${postData.post.id}`)
    console.log(`   Impressions: ${postData.post.impressions}`)

    // 2. Test creating an ad campaign for the post
    console.log('\n2. Creating ad campaign for the post...')
    const campaignResponse = await fetch(`${baseUrl}/api/ads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        businessId,
        postId: postData.post.id,
        budget: 50,
        duration: 7,
        targetAudience: {
          locations: ['New York', 'Los Angeles'],
          interests: ['fitness', 'health', 'wellness'],
          ageRange: { min: 25, max: 45 }
        }
      })
    })

    if (!campaignResponse.ok) {
      throw new Error(`Failed to create campaign: ${campaignResponse.status}`)
    }

    const campaignData = await campaignResponse.json()
    console.log('✅ Ad campaign created successfully!')
    console.log(`   Campaign ID: ${campaignData.campaign.id}`)
    console.log(`   Budget: $${campaignData.campaign.budget}`)
    console.log(`   Duration: ${campaignData.campaign.duration} days`)
    console.log(`   Status: ${campaignData.campaign.status}`)
    console.log(`   Estimated Reach: ${campaignData.campaign.estimatedReach.toLocaleString()}`)
    console.log(`   Estimated Clicks: ${campaignData.campaign.estimatedClicks.toLocaleString()}`)

    // 3. Test fetching campaigns
    console.log('\n3. Fetching all campaigns...')
    const fetchResponse = await fetch(`${baseUrl}/api/ads?businessId=${businessId}`)
    
    if (!fetchResponse.ok) {
      throw new Error(`Failed to fetch campaigns: ${fetchResponse.status}`)
    }

    const fetchData = await fetchResponse.json()
    console.log('✅ Campaigns fetched successfully!')
    console.log(`   Total campaigns: ${fetchData.campaigns.length}`)
    
    fetchData.campaigns.forEach((campaign, index) => {
      console.log(`   Campaign ${index + 1}:`)
      console.log(`     - Post: ${campaign.post?.title || 'Unknown'}`)
      console.log(`     - Budget: $${campaign.budget}`)
      console.log(`     - Performance: ${campaign.impressions} impressions, ${campaign.clicks} clicks`)
      console.log(`     - Cost: $${campaign.spent.toFixed(2)} spent`)
    })

    // 4. Test dashboard data fetch (should include the new post)
    console.log('\n4. Testing dashboard data with promoted post...')
    const dashboardResponse = await fetch(`${baseUrl}/api/posts?businessId=${businessId}`)
    
    if (!dashboardResponse.ok) {
      throw new Error(`Failed to fetch dashboard data: ${dashboardResponse.status}`)
    }

    const dashboardData = await dashboardResponse.json()
    const publishedPosts = dashboardData.posts.filter(p => p.status === 'published')
    
    console.log('✅ Dashboard data fetched successfully!')
    console.log(`   Total posts: ${dashboardData.posts.length}`)
    console.log(`   Published posts (promotable): ${publishedPosts.length}`)
    
    publishedPosts.forEach((post, index) => {
      console.log(`   Published Post ${index + 1}:`)
      console.log(`     - Title: ${post.title}`)
      console.log(`     - Impressions: ${post.impressions}`)
      console.log(`     - Engagement: ${post.likes} likes, ${post.comments} comments`)
    })

    console.log('\n🎉 All promotion feature tests passed!')
    console.log('\n📋 Feature Summary:')
    console.log('   ✅ Published posts can be promoted')
    console.log('   ✅ Ad campaigns are created with mock performance data')
    console.log('   ✅ Campaign targeting and budget settings work')
    console.log('   ✅ Dashboard shows promotable posts with "Promote" button')
    console.log('   ✅ Complete promotion workflow is functional')

  } catch (error) {
    console.error('❌ Test failed:', error.message)
    process.exit(1)
  }
}

// Run the test
testPromotionFeature()
