const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function testPostsDashboard() {
  try {
    console.log('=== TESTING POSTS DASHBOARD ISSUE ===\n')
    
    // Get the current user (Mitesh Kumar - demo21@gmail.com)
    const currentUser = await prisma.user.findUnique({
      where: { email: 'demo21@gmail.com' },
      include: {
        businesses: {
          include: {
            posts: {
              where: { status: 'published' },
              orderBy: { createdAt: 'desc' },
              take: 5
            }
          }
        }
      }
    })
    
    if (!currentUser) {
      console.log('Current user not found')
      return
    }
    
    console.log(`Current User: ${currentUser.name} (${currentUser.email})`)
    console.log(`User ID: ${currentUser.id}`)
    console.log(`Number of businesses: ${currentUser.businesses.length}`)
    
    // Test the exact API call that dashboard makes
    console.log('\n=== TESTING API CALL SIMULATION ===')
    
    const userBusinesses = await prisma.business.findMany({
      where: { userId: currentUser.id },
      select: { id: true, name: true }
    })
    
    console.log(`Found ${userBusinesses.length} businesses for user:`)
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
        },
        take: 5
      })
      
      console.log(`\nFound ${posts.length} posts total`)
      
      // Filter published posts (same as dashboard)
      const publishedPosts = posts.filter(post => post.status === 'published')
      console.log(`Found ${publishedPosts.length} published posts`)
      
      publishedPosts.forEach((post, index) => {
        console.log(`\n${index + 1}. "${post.title}"`)
        console.log(`   Status: ${post.status}`)
        console.log(`   Business: ${post.business?.name}`)
        console.log(`   Created: ${post.createdAt}`)
        console.log(`   Published: ${post.publishedAt}`)
        console.log(`   Platforms: ${post.platforms}`)
        console.log(`   Analytics: ${post.impressions} impressions, ${post.likes} likes, ${post.comments} comments`)
      })
      
      // Test the exact URL that dashboard would call
      console.log('\n=== TESTING EXACT API URL ===')
      console.log(`API URL would be: /api/posts?userId=${currentUser.id}&limit=5`)
      
      // Simulate the API response
      const postsWithAnalytics = publishedPosts.map(post => {
        const analytics = {
          impressions: post.impressions || Math.floor(Math.random() * 2000) + 100,
          likes: post.likes || Math.floor(Math.random() * 100) + 5,
          comments: post.comments || Math.floor(Math.random() * 30) + 1,
          shares: Math.floor(Math.random() * 20)
        }
        
        return {
          ...post,
          ...analytics
        }
      })
      
      console.log(`\nAPI would return ${postsWithAnalytics.length} posts with analytics`)
      
    } else {
      console.log('\nNo businesses found for user - this would cause empty posts')
    }
    
    // Check all published posts in database
    console.log('\n=== ALL PUBLISHED POSTS IN DATABASE ===')
    const allPublishedPosts = await prisma.post.findMany({
      where: { status: 'published' },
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
      orderBy: { createdAt: 'desc' }
    })
    
    console.log(`Total published posts in database: ${allPublishedPosts.length}`)
    allPublishedPosts.forEach((post, index) => {
      console.log(`${index + 1}. "${post.title}" - Business: ${post.business?.name} - User: ${post.business?.user?.email}`)
    })
    
  } catch (error) {
    console.error('Error testing posts dashboard:', error)
  } finally {
    await prisma.$disconnect()
  }
}

testPostsDashboard()
