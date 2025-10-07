const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function testPostsAPI() {
  try {
    console.log('=== TESTING POSTS API FOR MITESH TEST USER ===\n')
    
    // Find Mitesh Test user
    const miteshTestUser = await prisma.user.findUnique({
      where: { email: 'mitesh.kumar2@gmail.com' }
    })
    
    if (!miteshTestUser) {
      console.log('Mitesh Test user not found!')
      return
    }
    
    console.log(`Testing API for user: ${miteshTestUser.name} (ID: ${miteshTestUser.id})`)
    
    // Test the same logic as the API
    const userBusinesses = await prisma.business.findMany({
      where: { userId: miteshTestUser.id },
      select: { id: true, name: true }
    })
    
    console.log(`User has ${userBusinesses.length} businesses:`)
    userBusinesses.forEach(business => {
      console.log(`  - ${business.name} (ID: ${business.id})`)
    })
    
    if (userBusinesses.length > 0) {
      const posts = await prisma.post.findMany({
        where: {
          businessId: {
            in: userBusinesses.map(b => b.id)
          }
        },
        include: {
          schedules: true,
          business: {
            select: {
              name: true,
              industry: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: 5
      })
      
      console.log(`\nFound ${posts.length} posts:`)
      posts.forEach((post, index) => {
        console.log(`${index + 1}. "${post.title}" (${post.status})`)
        console.log(`   Business: ${post.business?.name}`)
        console.log(`   Created: ${post.createdAt}`)
        console.log(`   Platforms: ${post.platforms}`)
        console.log('')
      })
      
      // Test the API endpoint simulation
      console.log('=== SIMULATING API RESPONSE ===')
      const postsWithAnalytics = posts.map(post => ({
        ...post,
        impressions: Math.floor(Math.random() * 1000) + 100,
        likes: Math.floor(Math.random() * 50) + 5,
        comments: Math.floor(Math.random() * 20) + 1,
        shares: Math.floor(Math.random() * 10)
      }))
      
      console.log('API would return:')
      console.log(JSON.stringify({ posts: postsWithAnalytics }, null, 2))
      
    } else {
      console.log('No businesses found, so no posts will be returned')
    }
    
  } catch (error) {
    console.error('Error testing posts API:', error)
  } finally {
    await prisma.$disconnect()
  }
}

testPostsAPI()
