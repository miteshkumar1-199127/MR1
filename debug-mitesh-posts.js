const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function debugMiteshPosts() {
  try {
    console.log('🔍 Debugging posts for mitesh.kumar1@gmail.com...\n');

    // First, find the user
    const user = await prisma.user.findUnique({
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

    if (!user) {
      console.log('❌ User with email mitesh.kumar1@gmail.com not found');
      return;
    }

    console.log('✅ User found:');
    console.log(`   ID: ${user.id}`);
    console.log(`   Name: ${user.name}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Created: ${user.createdAt}`);
    console.log(`   Businesses: ${user.businesses.length}\n`);

    if (user.businesses.length === 0) {
      console.log('❌ No businesses found for this user');
      return;
    }

    // Check each business and its posts
    for (const business of user.businesses) {
      console.log(`📊 Business: ${business.name}`);
      console.log(`   ID: ${business.id}`);
      console.log(`   Industry: ${business.industry}`);
      console.log(`   Created: ${business.createdAt}`);
      console.log(`   Posts: ${business.posts.length}\n`);

      if (business.posts.length === 0) {
        console.log('   ❌ No posts found for this business\n');
        continue;
      }

      // Show all posts for this business
      console.log('   📝 Posts:');
      business.posts.forEach((post, index) => {
        console.log(`   ${index + 1}. ${post.title}`);
        console.log(`      ID: ${post.id}`);
        console.log(`      Status: ${post.status}`);
        console.log(`      Platforms: ${post.platforms}`);
        console.log(`      Created: ${post.createdAt}`);
        console.log(`      Updated: ${post.updatedAt}`);
        if (post.scheduledAt) {
          console.log(`      Scheduled: ${post.scheduledAt}`);
        }
        if (post.publishedAt) {
          console.log(`      Published: ${post.publishedAt}`);
        }
        console.log('');
      });
    }

    // Also check for any orphaned posts (posts without proper business relationship)
    console.log('🔍 Checking for any posts that might be orphaned...\n');
    
    const allPosts = await prisma.post.findMany({
      include: {
        business: {
          include: {
            user: true
          }
        }
      },
      where: {
        business: {
          user: {
            email: 'mitesh.kumar1@gmail.com'
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    console.log(`📊 Total posts found via direct query: ${allPosts.length}\n`);

    if (allPosts.length > 0) {
      console.log('📝 All posts for mitesh.kumar1@gmail.com:');
      allPosts.forEach((post, index) => {
        console.log(`${index + 1}. ${post.title}`);
        console.log(`   ID: ${post.id}`);
        console.log(`   Business: ${post.business.name}`);
        console.log(`   Status: ${post.status}`);
        console.log(`   Created: ${post.createdAt}`);
        console.log(`   Updated: ${post.updatedAt}`);
        console.log('');
      });
    }

    // Check recent database activity
    console.log('🕒 Checking recent database activity...\n');
    
    const recentPosts = await prisma.post.findMany({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
        }
      },
      include: {
        business: {
          include: {
            user: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    console.log(`📊 Posts created in last 7 days: ${recentPosts.length}`);
    
    const miteshRecentPosts = recentPosts.filter(post => 
      post.business.user.email === 'mitesh.kumar1@gmail.com'
    );
    
    console.log(`📊 Mitesh's posts in last 7 days: ${miteshRecentPosts.length}\n`);

    if (miteshRecentPosts.length > 0) {
      console.log('📝 Recent posts for Mitesh:');
      miteshRecentPosts.forEach((post, index) => {
        console.log(`${index + 1}. ${post.title}`);
        console.log(`   Created: ${post.createdAt}`);
        console.log(`   Status: ${post.status}`);
        console.log('');
      });
    }

  } catch (error) {
    console.error('❌ Error debugging posts:', error);
  } finally {
    await prisma.$disconnect();
  }
}

debugMiteshPosts();
