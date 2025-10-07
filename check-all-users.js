const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkAllUsers() {
  try {
    console.log('🔍 Checking all users in the database...\n');

    // Get all users
    const users = await prisma.user.findMany({
      include: {
        businesses: {
          include: {
            posts: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    console.log(`📊 Total users found: ${users.length}\n`);

    if (users.length === 0) {
      console.log('❌ No users found in the database');
      return;
    }

    // Show all users
    users.forEach((user, index) => {
      console.log(`${index + 1}. User: ${user.name || 'No name'}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   ID: ${user.id}`);
      console.log(`   Created: ${user.createdAt}`);
      console.log(`   Businesses: ${user.businesses.length}`);
      
      let totalPosts = 0;
      user.businesses.forEach(business => {
        totalPosts += business.posts.length;
      });
      console.log(`   Total Posts: ${totalPosts}`);
      console.log('');
    });

    // Check for users with similar emails
    console.log('🔍 Looking for users with similar emails to mitesh.kumar1@gmail.com...\n');
    
    const similarUsers = users.filter(user => 
      user.email.toLowerCase().includes('mitesh') || 
      user.email.toLowerCase().includes('kumar')
    );

    if (similarUsers.length > 0) {
      console.log('📧 Found users with similar emails:');
      similarUsers.forEach((user, index) => {
        console.log(`${index + 1}. ${user.email} - ${user.name || 'No name'}`);
      });
      console.log('');
    }

    // Check for any posts in the database
    console.log('🔍 Checking all posts in the database...\n');
    
    const allPosts = await prisma.post.findMany({
      include: {
        business: {
          include: {
            user: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    console.log(`📊 Total posts found: ${allPosts.length}\n`);

    if (allPosts.length > 0) {
      console.log('📝 Recent posts:');
      allPosts.slice(0, 10).forEach((post, index) => {
        console.log(`${index + 1}. "${post.title}"`);
        console.log(`   User: ${post.business.user.email}`);
        console.log(`   Business: ${post.business.name}`);
        console.log(`   Status: ${post.status}`);
        console.log(`   Created: ${post.createdAt}`);
        console.log('');
      });
    }

    // Check database file existence
    console.log('🔍 Checking database file...\n');
    const fs = require('fs');
    const path = require('path');
    
    const dbPath = path.join(__dirname, 'prisma', 'dev.db');
    if (fs.existsSync(dbPath)) {
      const stats = fs.statSync(dbPath);
      console.log(`✅ Database file exists: ${dbPath}`);
      console.log(`   Size: ${stats.size} bytes`);
      console.log(`   Modified: ${stats.mtime}`);
    } else {
      console.log(`❌ Database file not found: ${dbPath}`);
    }

  } catch (error) {
    console.error('❌ Error checking users:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAllUsers();
