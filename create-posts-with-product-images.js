const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function createPostsWithProductImages() {
  console.log('🎨 Creating posts with product images...\n')

  try {
    // Step 1: Create a test business
    console.log('1. Creating test business...')
    const testBusiness = await prisma.business.create({
      data: {
        name: 'Tech Gadgets Store',
        industry: 'Technology',
        description: 'Your one-stop shop for the latest tech gadgets and accessories',
        website: 'https://techgadgets.com',
        socialGoals: JSON.stringify(['Increase brand awareness', 'Generate leads', 'Drive sales']),
        targetAudience: 'Tech enthusiasts and early adopters aged 18-45',
        contentTypes: JSON.stringify(['Product showcases', 'Tech reviews', 'Behind-the-scenes']),
        catalogue: JSON.stringify([]),
        userId: 'test-user-product-images'
      }
    })
    console.log(`✅ Created business: ${testBusiness.name} (ID: ${testBusiness.id})`)

    // Step 2: Create test products with images
    console.log('\n2. Creating test products with images...')
    
    // Sample base64 image data (1x1 pixel images for demo)
    const sampleImageData = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
    
    const products = [
      {
        name: 'Smart Fitness Tracker',
        description: 'Advanced fitness tracker with heart rate monitoring and GPS',
        category: 'Wearables',
        price: 199.99,
        imageData: sampleImageData,
        imageType: 'image/png',
        imageName: 'fitness-tracker.png'
      },
      {
        name: 'Wireless Earbuds Pro',
        description: 'Premium wireless earbuds with noise cancellation',
        category: 'Audio',
        price: 149.99,
        imageData: sampleImageData,
        imageType: 'image/png',
        imageName: 'earbuds-pro.png'
      },
      {
        name: 'Smart Home Hub',
        description: 'Central control hub for all your smart home devices',
        category: 'Smart Home',
        price: 89.99,
        imageUrl: 'https://example.com/smart-hub.jpg',
        imageName: 'smart-hub.jpg',
        imageType: 'image/jpeg'
      }
    ]

    const createdProducts = []
    for (const product of products) {
      const createdProduct = await prisma.catalogueItem.create({
        data: {
          ...product,
          businessId: testBusiness.id
        }
      })
      createdProducts.push(createdProduct)
      console.log(`✅ Created product: ${createdProduct.name}`)
    }

    // Step 3: Create posts with product images
    console.log('\n3. Creating posts with product images...')
    
    const postsData = [
      {
        title: 'New Product Launch: Smart Fitness Tracker',
        caption: '🚀 Introducing our latest Smart Fitness Tracker! Track your workouts, monitor your heart rate, and achieve your fitness goals like never before. With built-in GPS and 7-day battery life, it\'s the perfect companion for your active lifestyle. #FitnessTracker #TechLaunch #HealthTech',
        platforms: ['instagram', 'facebook'],
        status: 'published',
        publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        productId: createdProducts[0].id,
        productImageData: createdProducts[0].imageData,
        productImageType: createdProducts[0].imageType,
        productImageName: createdProducts[0].imageName
      },
      {
        title: 'Experience Premium Audio with Wireless Earbuds Pro',
        caption: '🎵 Immerse yourself in crystal-clear sound with our Wireless Earbuds Pro! Featuring active noise cancellation and premium drivers, these earbuds deliver an unparalleled audio experience. Perfect for music lovers and professionals alike. #WirelessEarbuds #PremiumAudio #TechReview',
        platforms: ['instagram', 'facebook', 'whatsapp'],
        status: 'published',
        publishedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        productId: createdProducts[1].id,
        productImageData: createdProducts[1].imageData,
        productImageType: createdProducts[1].imageType,
        productImageName: createdProducts[1].imageName
      },
      {
        title: 'Transform Your Home with Smart Home Hub',
        caption: '🏠 Make your home smarter with our Smart Home Hub! Control all your connected devices from one central location. Easy setup, voice control, and seamless integration with popular smart home brands. The future of home automation is here! #SmartHome #HomeAutomation #ConnectedLiving',
        platforms: ['facebook', 'instagram'],
        status: 'published',
        publishedAt: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
        productId: createdProducts[2].id,
        productImageUrl: createdProducts[2].imageUrl,
        productImageType: createdProducts[2].imageType,
        productImageName: createdProducts[2].imageName
      },
      {
        title: 'Behind the Scenes: Our Design Process',
        caption: '👀 Ever wondered how we create our innovative products? Take a peek behind the scenes at our design process! From initial concept to final product, every detail is carefully crafted to deliver the best user experience. #BehindTheScenes #ProductDesign #Innovation',
        platforms: ['instagram', 'facebook'],
        status: 'published',
        publishedAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
        // This post doesn't have a product image
      },
      {
        title: 'Flash Sale: 30% Off All Products!',
        caption: '⚡ FLASH SALE ALERT! Get 30% off all our amazing tech products for the next 24 hours only! Don\'t miss out on these incredible deals. Use code FLASH30 at checkout. Limited time offer - shop now! #FlashSale #TechDeals #LimitedTime',
        platforms: ['instagram', 'facebook', 'whatsapp'],
        status: 'published',
        publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        productId: createdProducts[0].id, // Feature the fitness tracker
        productImageData: createdProducts[0].imageData,
        productImageType: createdProducts[0].imageType,
        productImageName: createdProducts[0].imageName
      }
    ]

    const createdPosts = []
    for (const postData of postsData) {
      const post = await prisma.post.create({
        data: {
          ...postData,
          platforms: JSON.stringify(postData.platforms),
          businessId: testBusiness.id
        }
      })
      createdPosts.push(post)
      console.log(`✅ Created post: ${post.title}`)
    }

    console.log('\n🎉 Successfully created posts with product images!')
    console.log(`📊 Summary:`)
    console.log(`   - Business: ${testBusiness.name}`)
    console.log(`   - Products: ${createdProducts.length}`)
    console.log(`   - Posts: ${createdPosts.length}`)
    console.log(`   - Posts with product images: ${createdPosts.filter(p => p.productImageData || p.productImageUrl).length}`)
    
    console.log('\n🔍 You can now view these posts in the dashboard:')
    console.log('   - Recent Posts widget will show product images')
    console.log('   - Published Posts slider will display product images')
    console.log('   - Each post with a product will show a small product image thumbnail')

    return {
      business: testBusiness,
      products: createdProducts,
      posts: createdPosts
    }

  } catch (error) {
    console.error('❌ Error creating posts with product images:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

// Run the script
if (require.main === module) {
  createPostsWithProductImages()
    .then(() => {
      console.log('\n✅ Script completed successfully!')
      process.exit(0)
    })
    .catch((error) => {
      console.error('\n❌ Script failed:', error)
      process.exit(1)
    })
}

module.exports = { createPostsWithProductImages }
