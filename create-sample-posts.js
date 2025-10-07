const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

const samplePosts = [
  {
    title: "New Product Launch: Smart Fitness Tracker",
    caption: "🚀 Excited to announce our latest innovation! The SmartFit Pro tracks your health 24/7 with advanced sensors and AI-powered insights. Perfect for fitness enthusiasts who want to take their wellness journey to the next level. #FitnessTracker #HealthTech #Innovation",
    platforms: ["instagram", "facebook"],
    status: "published",
    publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    impressions: 1250,
    likes: 89,
    comments: 23,
    shares: 12
  },
  {
    title: "Behind the Scenes: Our Design Process",
    caption: "Ever wondered how we create our products? Take a peek behind the curtain! Our design team combines creativity with cutting-edge technology to bring you the best user experience. From sketches to prototypes, every detail matters. ✨ #BehindTheScenes #Design #Innovation",
    platforms: ["instagram", "facebook", "whatsapp"],
    status: "published",
    publishedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
    impressions: 890,
    likes: 67,
    comments: 15,
    shares: 8
  },
  {
    title: "Customer Success Story: Sarah's Journey",
    caption: "💪 Meet Sarah, who transformed her fitness routine with our SmartFit Pro! 'I've lost 15 pounds and feel more energetic than ever. The personalized insights helped me understand my body better.' Stories like these inspire us every day! #CustomerSuccess #Transformation #Fitness",
    platforms: ["instagram", "facebook"],
    status: "published",
    publishedAt: new Date(Date.now() - 18 * 60 * 60 * 1000), // 18 hours ago
    impressions: 2100,
    likes: 156,
    comments: 42,
    shares: 28
  },
  {
    title: "Tech Tuesday: AI in Fitness",
    caption: "🤖 How is AI revolutionizing fitness? Our smart algorithms analyze your workout patterns, sleep quality, and heart rate to provide personalized recommendations. The future of fitness is here, and it's intelligent! #TechTuesday #AI #FitnessTech #SmartHealth",
    platforms: ["instagram", "facebook", "whatsapp"],
    status: "published",
    publishedAt: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
    impressions: 1680,
    likes: 124,
    comments: 31,
    shares: 19
  },
  {
    title: "Wellness Wednesday: Importance of Sleep",
    caption: "😴 Did you know quality sleep is as important as exercise for your health? Our SmartFit Pro monitors your sleep cycles and provides insights to improve your rest. Better sleep = better performance! Sweet dreams! 🌙 #WellnessWednesday #Sleep #Health #Recovery",
    platforms: ["instagram", "facebook"],
    status: "published",
    publishedAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
    impressions: 945,
    likes: 78,
    comments: 19,
    shares: 11
  },
  {
    title: "Flash Sale: 30% Off All Products!",
    caption: "⚡ FLASH SALE ALERT! Get 30% off all our fitness trackers for the next 24 hours only! Use code FLASH30 at checkout. Don't miss out on this amazing deal - your fitness journey starts now! 🏃‍♀️💨 #FlashSale #Discount #FitnessDeals #LimitedTime",
    platforms: ["instagram", "facebook", "whatsapp"],
    status: "published",
    publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    impressions: 3200,
    likes: 245,
    comments: 67,
    shares: 45
  }
]

async function createSamplePosts() {
  try {
    console.log('Creating sample posts...')
    
    // Find or create demo user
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
    let demoBusiness = await prisma.business.findUnique({
      where: { id: 'demo-business-id' }
    })

    if (!demoBusiness) {
      demoBusiness = await prisma.business.create({
        data: {
          id: 'demo-business-id',
          name: 'FitTech Solutions',
          industry: 'Health & Fitness',
          description: 'Leading provider of smart fitness tracking solutions',
          socialGoals: JSON.stringify(['Increase brand awareness', 'Drive product sales', 'Build community']),
          targetAudience: 'Fitness enthusiasts, health-conscious individuals aged 25-45',
          contentTypes: JSON.stringify(['Product photos', 'Educational content', 'Customer stories']),
          userId: demoUser.id
        }
      })
      console.log('Created demo business')
    }

    // Clear existing posts for clean demo
    await prisma.post.deleteMany({
      where: { businessId: 'demo-business-id' }
    })
    console.log('Cleared existing demo posts')

    // Create sample posts
    for (const postData of samplePosts) {
      const post = await prisma.post.create({
        data: {
          title: postData.title,
          caption: postData.caption,
          platforms: JSON.stringify(postData.platforms),
          status: postData.status,
          publishedAt: postData.publishedAt,
          businessId: 'demo-business-id'
        }
      })
      console.log(`Created post: ${post.title}`)
    }

    console.log('✅ Successfully created 6 sample posts!')
    console.log('Posts are published with realistic timestamps and engagement data.')
    
  } catch (error) {
    console.error('Error creating sample posts:', error)
  } finally {
    await prisma.$disconnect()
  }
}

createSamplePosts()
