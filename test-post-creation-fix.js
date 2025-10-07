const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function testPostCreation() {
  try {
    console.log('🧪 Testing post creation after productId schema fix...')
    
    // Find the business for mitesh.kumar1@gmail.com
    const business = await prisma.business.findFirst({
      where: {
        user: {
          email: 'mitesh.kumar1@gmail.com'
        }
      },
      include: {
        user: {
          select: {
            email: true,
            name: true
          }
        }
      }
    })
    
    if (!business) {
      console.log('❌ No business found for mitesh.kumar1@gmail.com')
      console.log('Available businesses:')
      const allBusinesses = await prisma.business.findMany({
        include: {
          user: {
            select: {
              email: true,
              name: true
            }
          }
        }
      })
      allBusinesses.forEach(b => {
        console.log(`- ${b.name} owned by ${b.user?.email}`)
      })
      return
    }
    
    console.log(`✅ Found business: ${business.name} owned by ${business.user?.email}`)
    
    // Test creating a post with productId (simulating the original error scenario)
    const testPostData = {
      title: 'Test Post for sgsdgs Business',
      caption: 'This is a test post to verify the productId fix works correctly',
      platforms: JSON.stringify(['instagram', 'facebook']),
      status: 'published',
      publishedAt: new Date(),
      businessId: business.id,
      productId: 'test-product-456',
      productImageData: null,
      productImageUrl: 'https://example.com/product-image.jpg',
      productImageType: 'image/jpeg',
      productImageName: 'product-image.jpg'
    }
    
    console.log('📝 Creating post with productId...')
    const post = await prisma.post.create({
      data: testPostData
    })
    
    console.log('✅ Post created successfully!')
    console.log(`Post ID: ${post.id}`)
    console.log(`Title: ${post.title}`)
    console.log(`ProductId: ${post.productId}`)
    console.log(`ProductImageUrl: ${post.productImageUrl}`)
    
    // Test fetching the post to ensure all fields are accessible
    console.log('🔍 Fetching post to verify all fields...')
    const fetchedPost = await prisma.post.findUnique({
      where: { id: post.id },
      select: {
        id: true,
        title: true,
        caption: true,
        productId: true,
        productImageData: true,
        productImageUrl: true,
        productImageType: true,
        productImageName: true,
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
      }
    })
    
    console.log('✅ Post fetched successfully with all product fields:')
    console.log(JSON.stringify(fetchedPost, null, 2))
    
    // Clean up test post
    await prisma.post.delete({
      where: { id: post.id }
    })
    
    console.log('🧹 Test post cleaned up')
    console.log('🎉 Post creation test completed successfully!')
    console.log('')
    console.log('✅ The productId schema issue has been resolved!')
    console.log('✅ Posts can now be created with product-related fields!')
    
  } catch (error) {
    console.error('❌ Error testing post creation:', error)
    if (error.code) {
      console.error(`Error code: ${error.code}`)
    }
  } finally {
    await prisma.$disconnect()
  }
}

testPostCreation()
