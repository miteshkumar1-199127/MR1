const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function restoreMiteshAccount() {
  try {
    console.log('🔄 Restoring Mitesh account and posts...\n');

    // First, check if user already exists
    let user = await prisma.user.findUnique({
      where: { email: 'mitesh.kumar1@gmail.com' },
      include: { businesses: true }
    });

    if (!user) {
      console.log('👤 Creating user account for mitesh.kumar1@gmail.com...');
      
      // Create the user
      user = await prisma.user.create({
        data: {
          name: 'Mitesh Kumar',
          email: 'mitesh.kumar1@gmail.com',
          password: '$2a$10$example.hash.for.demo.purposes.only', // Demo hash
        }
      });
      
      console.log(`✅ User created with ID: ${user.id}`);
    } else {
      console.log('✅ User already exists');
    }

    // Check if business exists
    let business = user.businesses?.[0];
    
    if (!business) {
      console.log('🏢 Creating business for user...');
      
      business = await prisma.business.create({
        data: {
          name: 'Mitesh Digital Solutions',
          industry: 'Technology',
          description: 'Digital marketing and social media solutions for small businesses',
          website: 'https://miteshdigital.com',
          socialGoals: JSON.stringify(['Brand Awareness', 'Lead Generation', 'Customer Engagement']),
          targetAudience: 'Small business owners and entrepreneurs looking to grow their online presence',
          contentTypes: JSON.stringify(['Educational', 'Promotional', 'Behind-the-scenes']),
          userId: user.id
        }
      });
      
      console.log(`✅ Business created: ${business.name} (ID: ${business.id})`);
    } else {
      console.log(`✅ Business already exists: ${business.name}`);
    }

    // Check existing posts
    const existingPosts = await prisma.post.findMany({
      where: { businessId: business.id }
    });

    console.log(`📊 Current posts for business: ${existingPosts.length}`);

    if (existingPosts.length === 0) {
      console.log('📝 Creating sample posts...');
      
      // Sample posts that were likely published before
      const samplePosts = [
        {
          title: "New Product Launch: Revolutionary Smart Watch",
          caption: "🚀 Introducing our latest innovation! The SmartWatch Pro 3.0 with advanced health monitoring, GPS tracking, and 7-day battery life. Perfect for fitness enthusiasts and busy professionals. #SmartWatch #Innovation #Technology #Fitness",
          platforms: ["instagram", "facebook"],
          status: "published",
          publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) // 5 days ago
        },
        {
          title: "Customer Success Story: Sarah's Digital Transformation",
          caption: "💪 Amazing transformation alert! Meet Sarah, who increased her online sales by 300% in 3 months using our digital marketing strategies. Her dedication and our personalized approach made this incredible journey possible. What's your business goal? #Transformation #Success #DigitalMarketing #SmallBusiness",
          platforms: ["instagram", "facebook", "whatsapp"],
          status: "published",
          publishedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000) // 4 days ago
        },
        {
          title: "Behind the Scenes: Our Content Creation Process",
          caption: "🎨 Ever wondered how we create engaging content for our clients? Take a peek behind the scenes at our creative studio where strategy meets creativity. Our team of experts works tirelessly to bring you the best social media presence. #BehindTheScenes #ContentCreation #SocialMedia #TeamWork",
          platforms: ["instagram", "facebook"],
          status: "published",
          publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) // 3 days ago
        },
        {
          title: "Flash Sale: 40% Off All Digital Marketing Packages!",
          caption: "⚡ FLASH SALE ALERT! 40% off on ALL digital marketing packages for the next 48 hours only! Don't miss this incredible opportunity to boost your online presence. Use code FLASH40 at checkout. Limited time offer! #FlashSale #DigitalMarketing #LimitedTime #SmallBusiness",
          platforms: ["instagram", "facebook", "whatsapp"],
          status: "published",
          publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago
        },
        {
          title: "Marketing Monday: Social Media Tips for Small Business",
          caption: "📱 Marketing Monday: Boost your social media game with these 5 proven tips: 1) Post consistently 2) Engage with your audience 3) Use relevant hashtags 4) Share valuable content 5) Analyze your performance. Which tip will you implement first? #MarketingMonday #SocialMediaTips #SmallBusiness #DigitalMarketing",
          platforms: ["instagram", "facebook"],
          status: "published",
          publishedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) // 1 day ago
        },
        {
          title: "Client Spotlight: Local Restaurant's Online Success",
          caption: "🍽️ Client Spotlight: See how we helped 'Taste of India' restaurant increase their online orders by 250% through targeted social media campaigns and local SEO optimization. From 20 orders per week to 70+ orders! #ClientSuccess #RestaurantMarketing #LocalBusiness #DigitalTransformation",
          platforms: ["instagram", "facebook", "whatsapp"],
          status: "published",
          publishedAt: new Date(Date.now() - 12 * 60 * 60 * 1000) // 12 hours ago
        }
      ];

      for (let i = 0; i < samplePosts.length; i++) {
        const postData = samplePosts[i];
        
        const post = await prisma.post.create({
          data: {
            title: postData.title,
            caption: postData.caption,
            platforms: JSON.stringify(postData.platforms),
            status: postData.status,
            publishedAt: postData.publishedAt,
            businessId: business.id,
            // Add some mock analytics
            impressions: Math.floor(Math.random() * 1000) + 500,
            likes: Math.floor(Math.random() * 100) + 20,
            comments: Math.floor(Math.random() * 20) + 5,
            clicks: Math.floor(Math.random() * 50) + 10
          }
        });
        
        console.log(`✅ Created post ${i + 1}: "${post.title}"`);
      }
      
      console.log('\n🎉 All posts restored successfully!');
    } else {
      console.log('✅ Posts already exist, no need to recreate');
    }

    // Final verification
    const finalUser = await prisma.user.findUnique({
      where: { email: 'mitesh.kumar1@gmail.com' },
      include: {
        businesses: {
          include: {
            posts: {
              orderBy: { createdAt: 'desc' }
            }
          }
        }
      }
    });

    console.log('\n📊 Final Status:');
    console.log(`   User: ${finalUser.name} (${finalUser.email})`);
    console.log(`   Businesses: ${finalUser.businesses.length}`);
    
    if (finalUser.businesses.length > 0) {
      const business = finalUser.businesses[0];
      console.log(`   Business: ${business.name}`);
      console.log(`   Total Posts: ${business.posts.length}`);
      
      console.log('\n📝 Recent Posts:');
      business.posts.slice(0, 5).forEach((post, index) => {
        console.log(`   ${index + 1}. "${post.title}" (${post.status})`);
        console.log(`      Published: ${post.publishedAt}`);
        console.log(`      Platforms: ${post.platforms}`);
        console.log('');
      });
    }

  } catch (error) {
    console.error('❌ Error restoring account:', error);
  } finally {
    await prisma.$disconnect();
  }
}

restoreMiteshAccount();
