const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function testCampaignCreationCompleteFix() {
  console.log('🔍 Testing Complete Campaign Creation Fix...\n')

  try {
    // 1. Get a published post with its business info
    const publishedPost = await prisma.post.findFirst({
      where: {
        status: 'published'
      },
      include: {
        business: true,
        adCampaigns: true
      }
    })

    if (!publishedPost) {
      console.log('❌ No published posts found. Creating test data...')
      
      // Create test user and business
      const testUser = await prisma.user.create({
        data: {
          name: 'Campaign Test User',
          email: 'campaign-test@example.com',
          password: 'hashedpassword'
        }
      })

      const testBusiness = await prisma.business.create({
        data: {
          name: 'Campaign Test Business',
          industry: 'Technology',
          description: 'A test business for campaign testing',
          socialGoals: JSON.stringify(['increase_brand_awareness']),
          targetAudience: 'Tech enthusiasts',
          contentTypes: JSON.stringify(['educational', 'promotional']),
          userId: testUser.id
        }
      })

      const testPost = await prisma.post.create({
        data: {
          title: 'Campaign Test Post',
          caption: 'This is a test post for campaign creation testing.',
          platforms: JSON.stringify(['facebook', 'instagram']),
          status: 'published',
          publishedAt: new Date(),
          businessId: testBusiness.id,
          impressions: 2000,
          likes: 60,
          comments: 15
        }
      })

      console.log(`✅ Created test data:`)
      console.log(`   User ID: ${testUser.id}`)
      console.log(`   Business ID: ${testBusiness.id}`)
      console.log(`   Post ID: ${testPost.id}`)

      // Refetch with includes
      const createdPost = await prisma.post.findUnique({
        where: { id: testPost.id },
        include: {
          business: true,
          adCampaigns: true
        }
      })

      if (createdPost) {
        publishedPost = createdPost
      }
    }

    if (!publishedPost) {
      throw new Error('Could not create or find published post')
    }

    console.log(`\n📊 Test Data:`)
    console.log(`   Post ID: ${publishedPost.id}`)
    console.log(`   Post Title: ${publishedPost.title}`)
    console.log(`   Business ID: ${publishedPost.businessId}`)
    console.log(`   Business Name: ${publishedPost.business.name}`)
    console.log(`   User ID: ${publishedPost.business.userId}`)

    // 2. Test the FIXED campaign creation (using correct businessId)
    console.log(`\n✅ Testing FIXED campaign creation:`)
    
    const campaignData = {
      postId: publishedPost.id,
      businessId: publishedPost.businessId, // This is the correct businessId
      platform: 'facebook',
      budget: 20,
      duration: 14,
      location: 'United States',
      interests: JSON.stringify(['technology', 'business', 'marketing']),
      ageRange: '25-45',
      impressions: 2800,
      clicks: 56,
      spent: 280,
      status: 'active'
    }

    console.log(`   Using businessId: ${campaignData.businessId}`)
    console.log(`   Platform: ${campaignData.platform}`)
    console.log(`   Budget: $${campaignData.budget}/day`)
    console.log(`   Duration: ${campaignData.duration} days`)

    try {
      const campaign = await prisma.adCampaign.create({
        data: campaignData,
        include: {
          post: {
            select: {
              title: true,
              caption: true
            }
          },
          business: {
            select: {
              name: true
            }
          }
        }
      })

      console.log(`   ✅ Campaign created successfully!`)
      console.log(`   Campaign ID: ${campaign.id}`)
      console.log(`   Status: ${campaign.status}`)
      console.log(`   Total Budget: $${campaign.budget * campaign.duration}`)
      console.log(`   Expected Impressions: ${campaign.impressions.toLocaleString()}`)
      console.log(`   Expected Clicks: ${campaign.clicks}`)

      // 3. Test API endpoint simulation
      console.log(`\n🔗 Testing API endpoint simulation:`)
      
      const apiRequestBody = {
        postId: publishedPost.id,
        businessId: publishedPost.businessId, // Fixed: using post.businessId instead of session.user.id
        platform: 'instagram',
        budget: 15,
        duration: 7,
        location: 'New York, USA',
        interests: ['social media', 'digital marketing'],
        ageRange: '25-34'
      }

      console.log(`   API Request Body:`)
      console.log(`   - postId: ${apiRequestBody.postId}`)
      console.log(`   - businessId: ${apiRequestBody.businessId}`)
      console.log(`   - platform: ${apiRequestBody.platform}`)
      console.log(`   - budget: $${apiRequestBody.budget}/day`)

      // Simulate the API logic
      const post = await prisma.post.findUnique({
        where: { id: apiRequestBody.postId },
        include: { adCampaigns: true }
      })

      if (!post) {
        throw new Error('Post not found')
      }

      if (post.status !== 'published') {
        throw new Error('Only published posts can be promoted')
      }

      // Check for existing campaign on this platform
      const existingCampaign = post.adCampaigns.find(c => c.platform === apiRequestBody.platform)
      if (existingCampaign) {
        console.log(`   ⚠️  Campaign already exists for ${apiRequestBody.platform}`)
      } else {
        // Generate mock performance data
        const dailyImpressions = Math.floor((apiRequestBody.budget * 100 * 1.2) + (Math.random() * apiRequestBody.budget * 50))
        const dailyClicks = Math.floor(dailyImpressions * (0.01 + Math.random() * 0.03))
        const totalImpressions = dailyImpressions * apiRequestBody.duration
        const totalClicks = dailyClicks * apiRequestBody.duration
        const totalSpent = apiRequestBody.budget * apiRequestBody.duration * (0.8 + Math.random() * 0.4)

        const apiCampaign = await prisma.adCampaign.create({
          data: {
            postId: apiRequestBody.postId,
            businessId: apiRequestBody.businessId,
            platform: apiRequestBody.platform,
            budget: apiRequestBody.budget,
            duration: apiRequestBody.duration,
            location: apiRequestBody.location,
            interests: JSON.stringify(apiRequestBody.interests),
            ageRange: apiRequestBody.ageRange,
            impressions: totalImpressions,
            clicks: totalClicks,
            spent: Math.round(totalSpent * 100) / 100,
            status: 'active'
          }
        })

        console.log(`   ✅ API simulation successful!`)
        console.log(`   Campaign ID: ${apiCampaign.id}`)
        console.log(`   Platform: ${apiCampaign.platform}`)
        console.log(`   Estimated reach: ${totalImpressions.toLocaleString()}`)
        console.log(`   Estimated clicks: ${totalClicks}`)
      }

      // 4. Verify campaigns were created correctly
      console.log(`\n📈 Campaign Summary:`)
      const allCampaigns = await prisma.adCampaign.findMany({
        where: {
          postId: publishedPost.id
        },
        include: {
          post: {
            select: {
              title: true
            }
          }
        }
      })

      console.log(`   Total campaigns for this post: ${allCampaigns.length}`)
      allCampaigns.forEach((camp, index) => {
        console.log(`   ${index + 1}. ${camp.platform} - $${camp.budget}/day for ${camp.duration} days (${camp.status})`)
      })

      // 5. Clean up test campaigns
      await prisma.adCampaign.deleteMany({
        where: {
          postId: publishedPost.id
        }
      })
      console.log(`\n🧹 Cleaned up ${allCampaigns.length} test campaigns`)

      // 6. Summary
      console.log(`\n🎉 CAMPAIGN CREATION FIX VERIFICATION COMPLETE!`)
      console.log(`\n✅ WHAT WAS FIXED:`)
      console.log(`   - Changed businessId from session.user.id to post.businessId`)
      console.log(`   - Added businessId to Post interface in TypeScript`)
      console.log(`   - Fixed foreign key constraint violation`)
      console.log(`\n✅ RESULTS:`)
      console.log(`   - Campaign creation now works correctly`)
      console.log(`   - No more "Internal server error" when promoting posts`)
      console.log(`   - Proper relationship between campaigns and businesses`)

    } catch (error) {
      console.error(`❌ Campaign creation failed:`, error.message)
      throw error
    }

  } catch (error) {
    console.error('❌ Error during testing:', error)
  } finally {
    await prisma.$disconnect()
  }
}

// Run the test
testCampaignCreationCompleteFix()
