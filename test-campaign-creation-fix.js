const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function testCampaignCreationFix() {
  console.log('🔍 Testing Campaign Creation Issue...\n')

  try {
    // 1. Check if we have users and businesses
    const users = await prisma.user.findMany({
      include: {
        businesses: true
      }
    })

    console.log(`Found ${users.length} users`)
    
    if (users.length === 0) {
      console.log('❌ No users found. Creating test user and business...')
      
      // Create test user
      const testUser = await prisma.user.create({
        data: {
          name: 'Test User',
          email: 'test@example.com',
          password: 'hashedpassword'
        }
      })

      // Create test business
      const testBusiness = await prisma.business.create({
        data: {
          name: 'Test Business',
          industry: 'Technology',
          description: 'A test business for debugging',
          socialGoals: JSON.stringify(['increase_brand_awareness']),
          targetAudience: 'Tech enthusiasts',
          contentTypes: JSON.stringify(['educational', 'promotional']),
          userId: testUser.id
        }
      })

      console.log(`✅ Created test user: ${testUser.id}`)
      console.log(`✅ Created test business: ${testBusiness.id}`)
    }

    // 2. Check for published posts
    const publishedPosts = await prisma.post.findMany({
      where: {
        status: 'published'
      },
      include: {
        business: true,
        adCampaigns: true
      }
    })

    console.log(`\nFound ${publishedPosts.length} published posts`)

    if (publishedPosts.length === 0) {
      console.log('❌ No published posts found. Creating test post...')
      
      const firstBusiness = await prisma.business.findFirst()
      if (!firstBusiness) {
        throw new Error('No business found to create post')
      }

      const testPost = await prisma.post.create({
        data: {
          title: 'Test Post for Campaign',
          caption: 'This is a test post to test campaign creation functionality.',
          platforms: JSON.stringify(['facebook', 'instagram']),
          status: 'published',
          publishedAt: new Date(),
          businessId: firstBusiness.id,
          impressions: 1500,
          likes: 45,
          comments: 12
        }
      })

      console.log(`✅ Created test post: ${testPost.id}`)
      publishedPosts.push({
        ...testPost,
        business: firstBusiness,
        adCampaigns: []
      })
    }

    // 3. Test the issue: Using userId instead of businessId
    console.log('\n🔍 Testing the current issue...')
    
    const testPost = publishedPosts[0]
    const userId = testPost.business.userId
    const correctBusinessId = testPost.business.id

    console.log(`Post ID: ${testPost.id}`)
    console.log(`User ID: ${userId}`)
    console.log(`Correct Business ID: ${correctBusinessId}`)
    console.log(`Post Business ID: ${testPost.businessId}`)

    // 4. Simulate the current broken request (using userId as businessId)
    console.log('\n❌ Simulating broken request (using userId as businessId):')
    
    try {
      const brokenCampaign = await prisma.adCampaign.create({
        data: {
          postId: testPost.id,
          businessId: userId, // This is wrong - using userId instead of businessId
          platform: 'facebook',
          budget: 10,
          duration: 7,
          interests: JSON.stringify(['technology', 'business']),
          impressions: 1000,
          clicks: 20,
          spent: 70,
          status: 'active'
        }
      })
      console.log('❌ Broken request succeeded (this should not happen)')
    } catch (error) {
      console.log(`✅ Broken request failed as expected: ${error.message}`)
    }

    // 5. Test the correct request (using actual businessId)
    console.log('\n✅ Testing correct request (using actual businessId):')
    
    try {
      const correctCampaign = await prisma.adCampaign.create({
        data: {
          postId: testPost.id,
          businessId: correctBusinessId, // This is correct
          platform: 'instagram',
          budget: 15,
          duration: 10,
          interests: JSON.stringify(['marketing', 'social media']),
          impressions: 1500,
          clicks: 30,
          spent: 150,
          status: 'active'
        }
      })
      console.log(`✅ Correct request succeeded: Campaign ID ${correctCampaign.id}`)
    } catch (error) {
      console.log(`❌ Correct request failed: ${error.message}`)
    }

    // 6. Show the fix needed
    console.log('\n🔧 THE FIX NEEDED:')
    console.log('In src/app/dashboard/posts/page.tsx, line ~280:')
    console.log('❌ CURRENT (BROKEN):')
    console.log('  businessId={session.user.id}')
    console.log('')
    console.log('✅ SHOULD BE:')
    console.log('  businessId={post.businessId}')
    console.log('')
    console.log('The PromotePostModal is receiving the user ID instead of the business ID,')
    console.log('which causes the foreign key constraint to fail when creating the campaign.')

    // 7. Clean up test campaigns
    await prisma.adCampaign.deleteMany({
      where: {
        postId: testPost.id
      }
    })
    console.log('\n🧹 Cleaned up test campaigns')

  } catch (error) {
    console.error('❌ Error during testing:', error)
  } finally {
    await prisma.$disconnect()
  }
}

// Run the test
testCampaignCreationFix()
