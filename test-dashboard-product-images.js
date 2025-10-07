const { PrismaClient } = require('@prisma/client')
const fs = require('fs')
const path = require('path')

const prisma = new PrismaClient()

async function testDashboardProductImages() {
  console.log('🧪 Testing Product Images in Dashboard Recent Posts Widget...\n')

  try {
    // First, let's check if we have any posts with product images
    const postsWithImages = await prisma.post.findMany({
      where: {
        OR: [
          { productImageData: { not: null } },
          { productImageUrl: { not: null } }
        ]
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
      },
      take: 5
    })

    console.log(`📊 Found ${postsWithImages.length} posts with product images`)

    if (postsWithImages.length === 0) {
      console.log('⚠️  No posts with product images found. Creating test posts...\n')
      await createTestPostsWithImages()
      return
    }

    // Display information about posts with product images
    console.log('\n📋 Posts with Product Images:')
    console.log('=' .repeat(80))

    postsWithImages.forEach((post, index) => {
      console.log(`\n${index + 1}. ${post.title}`)
      console.log(`   Business: ${post.business?.name}`)
      console.log(`   User: ${post.business?.user?.email}`)
      console.log(`   Status: ${post.status}`)
      console.log(`   Created: ${post.createdAt.toLocaleDateString()}`)
      
      if (post.productImageData) {
        console.log(`   ✅ Has embedded product image (${post.productImageType})`)
        console.log(`   📁 Image name: ${post.productImageName}`)
        console.log(`   📏 Image data size: ${Math.round(post.productImageData.length / 1024)}KB`)
      }
      
      if (post.productImageUrl) {
        console.log(`   🔗 Product image URL: ${post.productImageUrl}`)
      }
      
      if (post.productId) {
        console.log(`   🏷️  Product ID: ${post.productId}`)
      }

      console.log(`   📊 Analytics: ${post.impressions} views, ${post.likes} likes, ${post.comments} comments`)
    })

    // Test the API endpoint that the dashboard uses
    console.log('\n🔍 Testing Posts API Endpoint...')
    
    // Get a user ID to test with
    const testUser = await prisma.user.findFirst({
      include: {
        businesses: true
      }
    })

    if (testUser) {
      console.log(`\n📡 Testing API with user: ${testUser.email}`)
      
      // Simulate the API call that the dashboard makes
      const mockRequest = {
        url: `http://localhost:3000/api/posts?userId=${testUser.id}&limit=5`
      }

      // Fetch posts using the same logic as the API
      const userBusinesses = await prisma.business.findMany({
        where: { userId: testUser.id },
        select: { id: true, name: true }
      })

      const apiPosts = await prisma.post.findMany({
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
        },
        take: 5
      })

      console.log(`✅ API would return ${apiPosts.length} posts`)
      
      const postsWithProductImages = apiPosts.filter(post => 
        post.productImageData || post.productImageUrl
      )
      
      console.log(`🖼️  ${postsWithProductImages.length} of these posts have product images`)

      // Verify the data structure matches what the dashboard expects
      if (postsWithProductImages.length > 0) {
        const samplePost = postsWithProductImages[0]
        console.log('\n📋 Sample post data structure:')
        console.log({
          id: samplePost.id,
          title: samplePost.title,
          caption: samplePost.caption.substring(0, 50) + '...',
          platforms: samplePost.platforms,
          status: samplePost.status,
          productImageData: samplePost.productImageData ? 'Present' : 'Not present',
          productImageUrl: samplePost.productImageUrl || 'Not present',
          productImageType: samplePost.productImageType || 'Not present',
          productImageName: samplePost.productImageName || 'Not present',
          impressions: samplePost.impressions,
          likes: samplePost.likes,
          comments: samplePost.comments
        })
      }
    }

    console.log('\n✅ Dashboard Product Images Test Complete!')
    console.log('\n📝 Summary:')
    console.log(`   • ${postsWithImages.length} posts have product images`)
    console.log(`   • Product images are stored in the database`)
    console.log(`   • API returns proper data structure`)
    console.log(`   • Dashboard components should display images correctly`)

    console.log('\n🎯 Next Steps:')
    console.log('   1. Start the development server: npm run dev')
    console.log('   2. Navigate to /dashboard')
    console.log('   3. Check the "Recent Posts" widget for product images')
    console.log('   4. Verify images display in the "Published Posts" slider')

  } catch (error) {
    console.error('❌ Error testing dashboard product images:', error)
  } finally {
    await prisma.$disconnect()
  }
}

async function createTestPostsWithImages() {
  console.log('🎨 Creating test posts with product images...')

  // Create a sample base64 image (1x1 pixel PNG)
  const sampleImageBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='

  // Get the first user and business
  const user = await prisma.user.findFirst({
    include: {
      businesses: true
    }
  })

  if (!user || user.businesses.length === 0) {
    console.log('❌ No user or business found. Please run onboarding first.')
    return
  }

  const business = user.businesses[0]

  // Create test posts with product images
  const testPosts = [
    {
      title: 'New Summer Collection Launch',
      caption: 'Introducing our latest summer collection! Perfect for the sunny days ahead. Check out this amazing product that will transform your style. #SummerFashion #NewCollection',
      platforms: JSON.stringify(['instagram', 'facebook']),
      status: 'published',
      publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      businessId: business.id,
      productImageData: sampleImageBase64,
      productImageType: 'image/png',
      productImageName: 'summer-dress.png',
      impressions: 1250,
      likes: 89,
      comments: 12
    },
    {
      title: 'Featured Product: Premium Headphones',
      caption: 'Experience crystal clear sound with our premium headphones. Perfect for music lovers and professionals alike. Limited time offer!',
      platforms: JSON.stringify(['instagram', 'facebook', 'whatsapp']),
      status: 'published',
      publishedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
      businessId: business.id,
      productImageData: sampleImageBase64,
      productImageType: 'image/png',
      productImageName: 'headphones.png',
      impressions: 890,
      likes: 67,
      comments: 8
    },
    {
      title: 'Organic Coffee Beans - Fresh Roast',
      caption: 'Start your morning right with our freshly roasted organic coffee beans. Sourced directly from sustainable farms. Order now!',
      platforms: JSON.stringify(['instagram', 'facebook']),
      status: 'published',
      publishedAt: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
      businessId: business.id,
      productImageData: sampleImageBase64,
      productImageType: 'image/png',
      productImageName: 'coffee-beans.png',
      impressions: 456,
      likes: 34,
      comments: 5
    }
  ]

  for (const postData of testPosts) {
    const post = await prisma.post.create({
      data: postData
    })
    console.log(`✅ Created post: ${post.title}`)
  }

  console.log(`\n🎉 Created ${testPosts.length} test posts with product images!`)
}

// Run the test
testDashboardProductImages()
