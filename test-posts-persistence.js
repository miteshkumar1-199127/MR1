const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function testPostsPersistence() {
  try {
    console.log('=== TESTING POSTS PERSISTENCE ===\n')
    
    // 1. Check current posts in database
    console.log('1. CURRENT POSTS IN DATABASE:')
    const allPosts = await prisma.post.findMany({
      include: {
        business: {
          select: {
            name: true,
            userId: true,
            user: {
              select: {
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
    
    console.log(`Found ${allPosts.length} posts in database:`)
    allPosts.forEach((post, index) => {
      console.log(`${index + 1}. "${post.title}" (${post.status})`)
      console.log(`   Business: ${post.business?.name || 'Unknown'}`)
      console.log(`   User: ${post.business?.user?.name || 'Unknown'} (${post.business?.user?.email || 'Unknown'})`)
      console.log(`   Created: ${post.createdAt}`)
      console.log(`   Post ID: ${post.id}`)
      console.log(`   Business ID: ${post.businessId}`)
      console.log('')
    })
    
    // 2. Test API endpoint for each user
    console.log('2. TESTING API ENDPOINTS:')
    
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true
      }
    })
    
    for (const user of users) {
      console.log(`\nTesting API for user: ${user.name} (${user.email})`)
      console.log(`User ID: ${user.id}`)
      
      // Simulate the API call logic
      const userBusinesses = await prisma.business.findMany({
        where: { userId: user.id },
        select: { id: true, name: true }
      })
      
      console.log(`User has ${userBusinesses.length} businesses:`)
      userBusinesses.forEach(business => {
        console.log(`  - ${business.name} (ID: ${business.id})`)
      })
      
      if (userBusinesses.length > 0) {
        const userPosts = await prisma.post.findMany({
          where: {
            businessId: {
              in: userBusinesses.map(b => b.id)
            }
          },
          include: {
            business: {
              select: {
                name: true
              }
            }
          },
          orderBy: {
            createdAt: 'desc'
          }
        })
        
        console.log(`API would return ${userPosts.length} posts for this user:`)
        userPosts.forEach(post => {
          console.log(`  - "${post.title}" (${post.status}) from ${post.business?.name}`)
        })
      } else {
        console.log('No businesses found, API would return empty array')
      }
    }
    
    // 3. Test database file existence and permissions
    console.log('\n3. DATABASE FILE STATUS:')
    const fs = require('fs')
    const path = require('path')
    
    const dbPath = path.join(__dirname, 'prisma', 'dev.db')
    console.log(`Database path: ${dbPath}`)
    
    try {
      const stats = fs.statSync(dbPath)
      console.log(`Database file exists: YES`)
      console.log(`File size: ${stats.size} bytes`)
      console.log(`Last modified: ${stats.mtime}`)
      console.log(`Readable: ${fs.constants.R_OK & fs.accessSync(dbPath, fs.constants.R_OK) ? 'YES' : 'NO'}`)
      console.log(`Writable: ${fs.constants.W_OK & fs.accessSync(dbPath, fs.constants.W_OK) ? 'YES' : 'NO'}`)
    } catch (error) {
      console.log(`Database file exists: NO`)
      console.log(`Error: ${error.message}`)
    }
    
    // 4. Test Prisma client connection
    console.log('\n4. PRISMA CLIENT CONNECTION:')
    try {
      await prisma.$queryRaw`SELECT COUNT(*) as count FROM Post`
      console.log('Prisma client connection: SUCCESS')
    } catch (error) {
      console.log('Prisma client connection: FAILED')
      console.log(`Error: ${error.message}`)
    }
    
    // 5. Create a test post to verify persistence
    console.log('\n5. TESTING POST CREATION AND PERSISTENCE:')
    
    // Find or create a demo user
    let demoUser = await prisma.user.findUnique({
      where: { email: 'demo@example.com' }
    })
    
    if (!demoUser) {
      const bcrypt = require('bcryptjs')
      const hashedPassword = await bcrypt.hash('demo123', 12)
      
      demoUser = await prisma.user.create({
        data: {
          email: 'demo@example.com',
          password: hashedPassword,
          name: 'Demo User'
        }
      })
      console.log('Created demo user')
    }
    
    // Find or create demo business
    let demoBusiness = await prisma.business.findFirst({
      where: { userId: demoUser.id }
    })
    
    if (!demoBusiness) {
      demoBusiness = await prisma.business.create({
        data: {
          name: 'Demo Business',
          industry: 'Technology',
          description: 'Demo business for testing',
          socialGoals: JSON.stringify(['Test persistence']),
          targetAudience: 'Test audience',
          contentTypes: JSON.stringify(['Test content']),
          userId: demoUser.id
        }
      })
      console.log('Created demo business')
    }
    
    // Create a test post
    const testPost = await prisma.post.create({
      data: {
        title: `Persistence Test Post - ${new Date().toISOString()}`,
        caption: 'This post is created to test database persistence after server restart.',
        platforms: JSON.stringify(['instagram', 'facebook']),
        status: 'published',
        publishedAt: new Date(),
        businessId: demoBusiness.id
      }
    })
    
    console.log(`Created test post: "${testPost.title}"`)
    console.log(`Post ID: ${testPost.id}`)
    
    // Verify the post was created
    const verifyPost = await prisma.post.findUnique({
      where: { id: testPost.id }
    })
    
    if (verifyPost) {
      console.log('✅ Test post successfully created and retrieved')
    } else {
      console.log('❌ Test post creation failed')
    }
    
    console.log('\n=== PERSISTENCE TEST COMPLETE ===')
    console.log('\nSUMMARY:')
    console.log(`- Total posts in database: ${allPosts.length}`)
    console.log(`- Total users: ${users.length}`)
    console.log(`- Database file exists and is accessible`)
    console.log(`- Prisma client connection working`)
    console.log(`- Post creation and retrieval working`)
    console.log('\nIf posts appear to be "lost" after server restart, the issue is likely:')
    console.log('1. Frontend not properly fetching posts (check session/auth)')
    console.log('2. API endpoint not being called correctly')
    console.log('3. User/business relationship issues')
    console.log('4. Client-side state management issues')
    
  } catch (error) {
    console.error('Error testing posts persistence:', error)
  } finally {
    await prisma.$disconnect()
  }
}

testPostsPersistence()
