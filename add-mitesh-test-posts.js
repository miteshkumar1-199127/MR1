const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function addMiteshTestPosts() {
  try {
    console.log('=== ADDING POSTS FOR MITESH TEST ACCOUNT ===\n')
    
    // Find Mitesh Test user
    const miteshTestUser = await prisma.user.findUnique({
      where: { email: 'mitesh.kumar2@gmail.com' },
      include: {
        businesses: true
      }
    })
    
    if (!miteshTestUser) {
      console.log('Mitesh Test user not found!')
      return
    }
    
    console.log(`Found user: ${miteshTestUser.name} (${miteshTestUser.email})`)
    console.log(`User has ${miteshTestUser.businesses.length} businesses`)
    
    if (miteshTestUser.businesses.length === 0) {
      console.log('No businesses found for Mitesh Test user!')
      return
    }
    
    // Use the first business (or create posts for all businesses)
    const business = miteshTestUser.businesses[0]
    console.log(`Using business: ${business.name} (ID: ${business.id})`)
    
    // Sample posts to create
    const samplePosts = [
      {
        title: "New Product Launch: Revolutionary Smart Watch",
        caption: "🚀 Introducing our latest innovation! The SmartWatch Pro 3.0 with advanced health monitoring, GPS tracking, and 7-day battery life. Perfect for fitness enthusiasts and busy professionals. #SmartWatch #Innovation #Technology #Fitness",
        platforms: ["instagram", "facebook"],
        status: "published"
      },
      {
        title: "Customer Success Story: John's Transformation",
        caption: "💪 Amazing transformation alert! Meet John, who lost 30 pounds in 3 months using our fitness program. His dedication and our personalized approach made this incredible journey possible. What's your fitness goal? #Transformation #Success #Fitness #Motivation",
        platforms: ["instagram", "facebook", "whatsapp"],
        status: "published"
      },
      {
        title: "Behind the Scenes: Our Design Process",
        caption: "🎨 Ever wondered how we create our products? Take a peek behind the scenes at our design studio where creativity meets functionality. Our team of experts works tirelessly to bring you the best user experience. #BehindTheScenes #Design #Innovation #TeamWork",
        platforms: ["instagram", "facebook"],
        status: "published"
      },
      {
        title: "Flash Sale: 40% Off Everything!",
        caption: "⚡ FLASH SALE ALERT! 40% off on ALL products for the next 24 hours only! Don't miss this incredible opportunity to upgrade your lifestyle. Use code FLASH40 at checkout. Limited time offer! #FlashSale #Discount #LimitedTime #Shopping",
        platforms: ["instagram", "facebook", "whatsapp"],
        status: "published"
      },
      {
        title: "Wellness Wednesday: Mental Health Tips",
        caption: "🧠 Wellness Wednesday: Taking care of your mental health is just as important as physical health. Here are 5 simple tips to boost your mental wellbeing: 1) Practice mindfulness 2) Stay connected 3) Exercise regularly 4) Get enough sleep 5) Seek help when needed. #WellnessWednesday #MentalHealth #Wellbeing #SelfCare",
        platforms: ["instagram", "facebook"],
        status: "published"
      }
    ]
    
    console.log(`\nCreating ${samplePosts.length} posts...`)
    
    for (let i = 0; i < samplePosts.length; i++) {
      const postData = samplePosts[i]
      
      const post = await prisma.post.create({
        data: {
          title: postData.title,
          caption: postData.caption,
          platforms: JSON.stringify(postData.platforms),
          status: postData.status,
          publishedAt: new Date(),
          businessId: business.id
        }
      })
      
      console.log(`✅ Created post ${i + 1}: "${post.title}"`)
    }
    
    console.log('\n=== POSTS CREATED SUCCESSFULLY ===')
    
    // Verify posts were created
    const allPosts = await prisma.post.findMany({
      where: {
        businessId: business.id
      },
      select: {
        id: true,
        title: true,
        status: true,
        createdAt: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })
    
    console.log(`\nTotal posts for ${business.name}: ${allPosts.length}`)
    allPosts.forEach((post, index) => {
      console.log(`${index + 1}. "${post.title}" (${post.status}) - ${post.createdAt}`)
    })
    
  } catch (error) {
    console.error('Error adding posts:', error)
  } finally {
    await prisma.$disconnect()
  }
}

addMiteshTestPosts()
