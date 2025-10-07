const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function fixProductIdSchema() {
  try {
    console.log('🔧 Fixing productId schema issue...')
    
    // First, let's check if the productId column exists by trying to query it
    try {
      const testPost = await prisma.post.findFirst({
        select: {
          id: true,
          productId: true
        }
      })
      console.log('✅ productId column already exists in database')
      return
    } catch (error) {
      if (error.code === 'P2022') {
        console.log('❌ productId column does not exist, need to update database schema')
      } else {
        throw error
      }
    }
    
    // Use raw SQL to add the missing columns
    console.log('📝 Adding missing product-related columns to Post table...')
    
    await prisma.$executeRaw`
      ALTER TABLE Post ADD COLUMN productId TEXT;
    `
    
    await prisma.$executeRaw`
      ALTER TABLE Post ADD COLUMN productImageData TEXT;
    `
    
    await prisma.$executeRaw`
      ALTER TABLE Post ADD COLUMN productImageUrl TEXT;
    `
    
    await prisma.$executeRaw`
      ALTER TABLE Post ADD COLUMN productImageType TEXT;
    `
    
    await prisma.$executeRaw`
      ALTER TABLE Post ADD COLUMN productImageName TEXT;
    `
    
    console.log('✅ Successfully added product-related columns to Post table')
    
    // Test creating a post with productId
    console.log('🧪 Testing post creation with productId...')
    
    // First, find a business to test with
    const business = await prisma.business.findFirst({
      include: {
        user: {
          select: {
            email: true
          }
        }
      }
    })
    
    if (!business) {
      console.log('⚠️  No business found for testing. Please create a business first.')
      return
    }
    
    console.log(`Found business: ${business.name} owned by ${business.user?.email}`)
    
    // Create a test post with productId
    const testPost = await prisma.post.create({
      data: {
        title: 'Test Post with Product ID',
        caption: 'This is a test post to verify productId field works',
        platforms: JSON.stringify(['instagram']),
        status: 'published',
        publishedAt: new Date(),
        businessId: business.id,
        productId: 'test-product-123',
        productImageData: null,
        productImageUrl: null,
        productImageType: null,
        productImageName: null
      }
    })
    
    console.log('✅ Successfully created test post with productId:', testPost.id)
    
    // Clean up test post
    await prisma.post.delete({
      where: { id: testPost.id }
    })
    
    console.log('🧹 Cleaned up test post')
    console.log('🎉 Schema fix completed successfully!')
    
  } catch (error) {
    console.error('❌ Error fixing schema:', error)
    
    if (error.code === 'P2010') {
      console.log('💡 Column might already exist. Let\'s check the current schema...')
      
      // Try to describe the table structure
      try {
        const result = await prisma.$queryRaw`PRAGMA table_info(Post);`
        console.log('Current Post table structure:', result)
      } catch (pragmaError) {
        console.log('Could not get table info:', pragmaError.message)
      }
    }
  } finally {
    await prisma.$disconnect()
  }
}

fixProductIdSchema()
