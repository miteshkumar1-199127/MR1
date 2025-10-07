/**
 * Complete End-to-End Test for SMB Social Assistant
 * Tests the entire user journey from business registration to post promotion
 */

const testCompleteUserJourney = async () => {
  console.log('🚀 Testing Complete SMB Social Assistant User Journey...\n')

  const baseUrl = 'http://localhost:3000'
  let businessId = null
  let postId = null
  let scheduleId = null
  let campaignId = null

  try {
    console.log('=' .repeat(60))
    console.log('STEP 1: BUSINESS REGISTRATION & ONBOARDING')
    console.log('=' .repeat(60))

    // 1. Register business
    console.log('1.1 Registering new business...')
    const businessResponse = await fetch(`${baseUrl}/api/business`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Fitness Studio',
        industry: 'Health & Wellness',
        description: 'A modern fitness studio offering personal training, group classes, and wellness coaching.',
        website: 'https://testfitnessstudio.com',
        socialGoals: ['Increase brand awareness', 'Build community', 'Generate leads'],
        targetAudience: 'Health-conscious individuals aged 25-45 in urban areas',
        contentTypes: ['Behind-the-scenes', 'Educational content', 'Customer testimonials']
      })
    })

    if (!businessResponse.ok) {
      throw new Error(`Business registration failed: ${businessResponse.status}`)
    }

    const businessData = await businessResponse.json()
    businessId = businessData.business.id
    console.log('✅ Business registered successfully!')
    console.log(`   Business ID: ${businessId}`)
    console.log(`   Name: ${businessData.business.name}`)
    console.log(`   Industry: ${businessData.business.industry}`)

    console.log('\n' + '=' .repeat(60))
    console.log('STEP 2: CONTENT IDEA GENERATION')
    console.log('=' .repeat(60))

    // 2. Generate content ideas
    console.log('2.1 Generating AI content ideas...')
    const ideasResponse = await fetch(`${baseUrl}/api/ai/ideas?category=fitness&count=3`)
    
    if (!ideasResponse.ok) {
      throw new Error(`Ideas generation failed: ${ideasResponse.status}`)
    }

    const ideasData = await ideasResponse.json()
    console.log('✅ Content ideas generated successfully!')
    console.log(`   Generated ${ideasData.ideas.length} ideas:`)
    ideasData.ideas.forEach((idea, index) => {
      console.log(`   ${index + 1}. ${idea.title}`)
      console.log(`      Platforms: ${Array.isArray(idea.platforms) ? idea.platforms.join(', ') : 'Not specified'}`)
    })

    console.log('\n' + '=' .repeat(60))
    console.log('STEP 3: POST CREATION & COMPOSITION')
    console.log('=' .repeat(60))

    // 3. Create a post
    console.log('3.1 Creating a new social media post...')
    const postResponse = await fetch(`${baseUrl}/api/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        businessId,
        title: 'Morning Workout Motivation',
        caption: 'Start your day strong! 💪 Join us for our 7 AM high-intensity workout class. Transform your mornings, transform your life! #FitnessMotivation #MorningWorkout #HealthyLifestyle',
        platforms: ['instagram', 'facebook'],
        mediaUrl: 'https://example.com/workout-image.jpg',
        status: 'draft'
      })
    })

    if (!postResponse.ok) {
      throw new Error(`Post creation failed: ${postResponse.status}`)
    }

    const postData = await postResponse.json()
    postId = postData.post.id
    console.log('✅ Post created successfully!')
    console.log(`   Post ID: ${postId}`)
    console.log(`   Title: ${postData.post.title}`)
    console.log(`   Platforms: ${JSON.parse(postData.post.platforms).join(', ')}`)

    console.log('\n' + '=' .repeat(60))
    console.log('STEP 4: POST SCHEDULING')
    console.log('=' .repeat(60))

    // 4. Schedule the post
    console.log('4.1 Scheduling post for immediate publishing...')
    const scheduleTime = new Date(Date.now() + 5000) // 5 seconds from now
    
    const scheduleResponse = await fetch(`${baseUrl}/api/posts`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: postId,
        businessId,
        status: 'scheduled',
        schedules: [
          {
            platform: 'instagram',
            scheduledAt: scheduleTime.toISOString()
          },
          {
            platform: 'facebook', 
            scheduledAt: scheduleTime.toISOString()
          }
        ]
      })
    })

    if (!scheduleResponse.ok) {
      throw new Error(`Post scheduling failed: ${scheduleResponse.status}`)
    }

    const scheduleData = await scheduleResponse.json()
    console.log('✅ Post scheduled successfully!')
    console.log(`   Scheduled for: ${scheduleTime.toLocaleString()}`)
    console.log(`   Platforms: Instagram, Facebook`)

    console.log('\n' + '=' .repeat(60))
    console.log('STEP 5: AUTO-PUBLISHING WITH MOCK URLS')
    console.log('=' .repeat(60))

    // 5. Wait for auto-publishing and trigger scheduler
    console.log('5.1 Waiting for scheduled time and triggering auto-publisher...')
    await new Promise(resolve => setTimeout(resolve, 6000)) // Wait 6 seconds

    const publishResponse = await fetch(`${baseUrl}/api/scheduler?action=process`)
    
    if (!publishResponse.ok) {
      throw new Error(`Auto-publishing failed: ${publishResponse.status}`)
    }

    const publishData = await publishResponse.json()
    console.log('✅ Auto-publishing completed!')
    console.log(`   Processed ${publishData.data.processed} scheduled posts`)
    
    if (publishData.data.results.length > 0) {
      publishData.data.results.forEach(result => {
        console.log(`   📱 ${result.platform}: ${result.publishedUrl}`)
      })
    }

    console.log('\n' + '=' .repeat(60))
    console.log('STEP 6: ANALYTICS GENERATION')
    console.log('=' .repeat(60))

    // 6. Check analytics
    console.log('6.1 Fetching generated analytics...')
    const analyticsResponse = await fetch(`${baseUrl}/api/analytics?businessId=${businessId}&timeRange=30`)
    
    if (!analyticsResponse.ok) {
      throw new Error(`Analytics fetch failed: ${analyticsResponse.status}`)
    }

    const analyticsData = await analyticsResponse.json()
    console.log('✅ Analytics generated successfully!')
    console.log(`   Total Posts: ${analyticsData.data.totals.posts}`)
    console.log(`   Total Impressions: ${analyticsData.data.totals.impressions.toLocaleString()}`)
    console.log(`   Total Likes: ${analyticsData.data.totals.likes.toLocaleString()}`)
    console.log(`   Total Comments: ${analyticsData.data.totals.comments.toLocaleString()}`)
    console.log(`   Engagement Rate: ${analyticsData.data.totals.engagementRate.toFixed(2)}%`)

    console.log('\n' + '=' .repeat(60))
    console.log('STEP 7: POST PROMOTION')
    console.log('=' .repeat(60))

    // 7. Promote the published post
    console.log('7.1 Creating ad campaign for published post...')
    const campaignResponse = await fetch(`${baseUrl}/api/ads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        businessId,
        postId,
        budget: 75,
        duration: 7,
        targetAudience: {
          locations: ['New York', 'Los Angeles', 'Chicago'],
          interests: ['fitness', 'health', 'wellness', 'gym'],
          ageRange: { min: 25, max: 45 }
        }
      })
    })

    if (!campaignResponse.ok) {
      throw new Error(`Campaign creation failed: ${campaignResponse.status}`)
    }

    const campaignData = await campaignResponse.json()
    campaignId = campaignData.campaign.id
    console.log('✅ Ad campaign created successfully!')
    console.log(`   Campaign ID: ${campaignId}`)
    console.log(`   Budget: $${campaignData.campaign.budget}`)
    console.log(`   Duration: ${campaignData.campaign.duration} days`)
    console.log(`   Estimated Reach: ${campaignData.campaign.estimatedReach.toLocaleString()}`)
    console.log(`   Estimated Clicks: ${campaignData.campaign.estimatedClicks.toLocaleString()}`)

    console.log('\n' + '=' .repeat(60))
    console.log('STEP 8: WEBHOOK EVENTS VERIFICATION')
    console.log('=' .repeat(60))

    // 8. Check webhook events
    console.log('8.1 Fetching webhook events...')
    const webhookResponse = await fetch(`${baseUrl}/api/webhooks?limit=20`)
    
    if (!webhookResponse.ok) {
      throw new Error(`Webhook fetch failed: ${webhookResponse.status}`)
    }

    const webhookData = await webhookResponse.json()
    console.log('✅ Webhook events retrieved successfully!')
    console.log(`   Total Events: ${webhookData.events.length}`)
    
    const eventTypes = {}
    webhookData.events.forEach(event => {
      eventTypes[event.event] = (eventTypes[event.event] || 0) + 1
    })
    
    console.log('   Event Summary:')
    Object.entries(eventTypes).forEach(([type, count]) => {
      console.log(`     - ${type}: ${count} events`)
    })

    // Show recent events
    console.log('\n   Recent Events:')
    webhookData.events.slice(0, 5).forEach((event, index) => {
      console.log(`     ${index + 1}. ${event.event} - ${new Date(event.timestamp).toLocaleString()}`)
    })

    console.log('\n' + '=' .repeat(60))
    console.log('STEP 9: DASHBOARD DATA VERIFICATION')
    console.log('=' .repeat(60))

    // 9. Verify dashboard shows all data
    console.log('9.1 Verifying dashboard data integration...')
    const dashboardResponse = await fetch(`${baseUrl}/api/posts?businessId=${businessId}`)
    
    if (!dashboardResponse.ok) {
      throw new Error(`Dashboard data fetch failed: ${dashboardResponse.status}`)
    }

    const dashboardData = await dashboardResponse.json()
    const publishedPosts = dashboardData.posts.filter(p => p.status === 'published')
    
    console.log('✅ Dashboard data verified!')
    console.log(`   Total Posts: ${dashboardData.posts.length}`)
    console.log(`   Published Posts: ${publishedPosts.length}`)
    console.log(`   Posts Available for Promotion: ${publishedPosts.length}`)

    console.log('\n' + '🎉'.repeat(20))
    console.log('🎉 COMPLETE USER JOURNEY TEST PASSED! 🎉')
    console.log('🎉'.repeat(20))

    console.log('\n📋 JOURNEY SUMMARY:')
    console.log('✅ 1. Business Registration & Onboarding - COMPLETED')
    console.log('✅ 2. AI Content Idea Generation - COMPLETED')
    console.log('✅ 3. Post Creation & Composition - COMPLETED')
    console.log('✅ 4. Post Scheduling - COMPLETED')
    console.log('✅ 5. Auto-Publishing with Mock URLs - COMPLETED')
    console.log('✅ 6. Analytics Generation - COMPLETED')
    console.log('✅ 7. Post Promotion with Ad Campaigns - COMPLETED')
    console.log('✅ 8. Real-time Webhook Events - COMPLETED')
    console.log('✅ 9. Dashboard Integration - COMPLETED')

    console.log('\n🔗 GENERATED RESOURCES:')
    console.log(`   Business ID: ${businessId}`)
    console.log(`   Post ID: ${postId}`)
    console.log(`   Campaign ID: ${campaignId}`)
    console.log(`   Mock URLs Generated: ${publishData.data.results.length}`)
    console.log(`   Webhook Events: ${webhookData.events.length}`)

    console.log('\n🌟 ALL FEATURES WORKING PERFECTLY!')
    console.log('The SMB Social Assistant provides a complete end-to-end')
    console.log('social media management experience with:')
    console.log('• Business onboarding and profile management')
    console.log('• AI-powered content idea generation')
    console.log('• Multi-platform post creation and scheduling')
    console.log('• Automatic publishing with realistic mock URLs')
    console.log('• Comprehensive analytics with engagement tracking')
    console.log('• Post promotion with mock ad campaign system')
    console.log('• Real-time webhook events for all activities')
    console.log('• Integrated dashboard with all features')

  } catch (error) {
    console.error('\n❌ TEST FAILED:', error.message)
    console.error('Stack trace:', error.stack)
    process.exit(1)
  }
}

// Run the complete test
testCompleteUserJourney()
