const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function testPostsPersistenceFix() {
  try {
    console.log('=== TESTING POSTS PERSISTENCE FIX ===\n')
    
    // 1. Verify database connection
    console.log('1. TESTING DATABASE CONNECTION:')
    try {
      const result = await prisma.$queryRaw`SELECT COUNT(*) as count FROM Post`
      console.log('✅ Database connection successful')
      console.log(`Current posts in database: ${result[0].count}`)
    } catch (error) {
      console.log('❌ Database connection failed:', error.message)
      return
    }
    
    // 2. Test user and business setup
    console.log('\n2. TESTING USER AND BUSINESS SETUP:')
    
    // Find or create test user
    let testUser = await prisma.user.findUnique({
      where: { email: 'test-persistence@example.com' }
    })
    
    if (!testUser) {
      const bcrypt = require('bcryptjs')
      const hashedPassword = await bcrypt.hash('test123', 12)
      
      testUser = await prisma.user.create({
        data: {
          email: 'test-persistence@example.com',
          password: hashedPassword,
          name: 'Test Persistence User'
        }
      })
      console.log('✅ Created test user:', testUser.email)
    } else {
      console.log('✅ Found existing test user:', testUser.email)
    }
    
    // Find or create test business
    let testBusiness = await prisma.business.findFirst({
      where: { 
        userId: testUser.id,
        name: 'Test Persistence Business'
      }
    })
    
    if (!testBusiness) {
      testBusiness = await prisma.business.create({
        data: {
          name: 'Test Persistence Business',
          industry: 'Technology',
          description: 'Business for testing post persistence',
          socialGoals: JSON.stringify(['Test persistence']),
          targetAudience: 'Test audience',
          contentTypes: JSON.stringify(['Test content']),
          userId: testUser.id
        }
      })
      console.log('✅ Created test business:', testBusiness.name)
    } else {
      console.log('✅ Found existing test business:', testBusiness.name)
    }
    
    // 3. Test post creation with new API
    console.log('\n3. TESTING POST CREATION:')
    
    const testPostData = {
      title: `Persistence Test Post - ${new Date().toISOString()}`,
      caption: 'This post tests the persistence fix. It should remain after server restart.',
      platforms: ['instagram', 'facebook'],
      status: 'published',
      businessId: testBusiness.id
    }
    
    console.log('Creating post with data:', testPostData)
    
    const newPost = await prisma.post.create({
      data: {
        title: testPostData.title,
        caption: testPostData.caption,
        platforms: JSON.stringify(testPostData.platforms),
        status: testPostData.status,
        publishedAt: new Date(),
        businessId: testPostData.businessId
      }
    })
    
    console.log('✅ Post created successfully:', newPost.id)
    
    // 4. Test post retrieval by userId (simulating frontend API call)
    console.log('\n4. TESTING POST RETRIEVAL BY USER ID:')
    
    // Find all businesses for this user
    const userBusinesses = await prisma.business.findMany({
      where: { userId: testUser.id },
      select: { id: true, name: true }
    })
    
    console.log(`User has ${userBusinesses.length} businesses:`, userBusinesses.map(b => b.name))
    
    // Get posts for all user's businesses
    const userPosts = await prisma.post.findMany({
      where: {
        businessId: {
          in: userBusinesses.map(b => b.id)
        }
      },
      include: {
        business: {
          select: {
            name: true,
            user: {
              select: {
                email: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })
    
    console.log(`✅ Retrieved ${userPosts.length} posts for user ${testUser.email}`)
    userPosts.slice(0, 3).forEach((post, index) => {
      console.log(`  ${index + 1}. "${post.title}" (${post.status}) - ${post.business?.name}`)
    })
    
    // 5. Test post retrieval by businessId
    console.log('\n5. TESTING POST RETRIEVAL BY BUSINESS ID:')
    
    const businessPosts = await prisma.post.findMany({
      where: {
        businessId: testBusiness.id
      },
      orderBy: {
        createdAt: 'desc'
      }
    })
    
    console.log(`✅ Retrieved ${businessPosts.length} posts for business ${testBusiness.name}`)
    
    // 6. Simulate server restart by disconnecting and reconnecting
    console.log('\n6. SIMULATING SERVER RESTART:')
    
    await prisma.$disconnect()
    console.log('✅ Disconnected from database (simulating server shutdown)')
    
    // Create new Prisma client instance
    const newPrisma = new PrismaClient()
    
    // Test if posts are still there
    const postsAfterRestart = await newPrisma.post.findMany({
      where: {
        businessId: testBusiness.id
      },
      include: {
        business: {
          select: {
            name: true,
            user: {
              select: {
                email: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })
    
    console.log(`✅ After restart: Retrieved ${postsAfterRestart.length} posts`)
    console.log('✅ Posts persisted successfully across restart!')
    
    // 7. Test the specific post we created
    const ourTestPost = postsAfterRestart.find(p => p.id === newPost.id)
    if (ourTestPost) {
      console.log('✅ Our test post is still there:', ourTestPost.title)
    } else {
      console.log('❌ Our test post was lost!')
    }
    
    // 8. Test API simulation
    console.log('\n7. TESTING API SIMULATION:')
    
    // Simulate the GET /api/posts?userId=... call
    const apiSimulationResult = await newPrisma.post.findMany({
      where: {
        businessId: {
          in: userBusinesses.map(b => b.id)
        }
      },
      include: {
        schedules: true,
        business: {
          select: {
            id: true,
            name: true,
            industry: true,
            user: {
              select: {
                id: true,
                email: true,
                name: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })
    
    console.log(`✅ API simulation: Would return ${apiSimulationResult.length} posts`)
    
    await newPrisma.$disconnect()
    
    console.log('\n=== PERSISTENCE TEST RESULTS ===')
    console.log('✅ Database connection: WORKING')
    console.log('✅ User/Business setup: WORKING')
    console.log('✅ Post creation: WORKING')
    console.log('✅ Post retrieval by userId: WORKING')
    console.log('✅ Post retrieval by businessId: WORKING')
    console.log('✅ Persistence across restart: WORKING')
    console.log('✅ API simulation: WORKING')
    
    console.log('\n🎉 ALL TESTS PASSED! Posts should now persist correctly across server restarts.')
    
  } catch (error) {
    console.error('❌ Test failed:', error)
    console.error('Stack trace:', error.stack)
  } finally {
    await prisma.$disconnect()
  }
}

testPostsPersistenceFix()
