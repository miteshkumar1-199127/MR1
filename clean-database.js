const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function cleanDatabase() {
  console.log('🧹 Starting database cleanup...');
  
  try {
    // Delete in order to respect foreign key constraints
    console.log('Deleting AdCampaigns...');
    const deletedAdCampaigns = await prisma.adCampaign.deleteMany({});
    console.log(`✅ Deleted ${deletedAdCampaigns.count} ad campaigns`);

    console.log('Deleting AnalyticsSnapshots...');
    const deletedAnalytics = await prisma.analyticsSnapshot.deleteMany({});
    console.log(`✅ Deleted ${deletedAnalytics.count} analytics snapshots`);

    console.log('Deleting Schedules...');
    const deletedSchedules = await prisma.schedule.deleteMany({});
    console.log(`✅ Deleted ${deletedSchedules.count} schedules`);

    console.log('Deleting Posts...');
    const deletedPosts = await prisma.post.deleteMany({});
    console.log(`✅ Deleted ${deletedPosts.count} posts`);

    console.log('Deleting CatalogueItems...');
    const deletedCatalogueItems = await prisma.catalogueItem.deleteMany({});
    console.log(`✅ Deleted ${deletedCatalogueItems.count} catalogue items`);

    console.log('Deleting Businesses...');
    const deletedBusinesses = await prisma.business.deleteMany({});
    console.log(`✅ Deleted ${deletedBusinesses.count} businesses`);

    console.log('Deleting Sessions...');
    const deletedSessions = await prisma.session.deleteMany({});
    console.log(`✅ Deleted ${deletedSessions.count} sessions`);

    console.log('Deleting Accounts...');
    const deletedAccounts = await prisma.account.deleteMany({});
    console.log(`✅ Deleted ${deletedAccounts.count} accounts`);

    console.log('Deleting Users...');
    const deletedUsers = await prisma.user.deleteMany({});
    console.log(`✅ Deleted ${deletedUsers.count} users`);

    console.log('Deleting VerificationTokens...');
    const deletedTokens = await prisma.verificationToken.deleteMany({});
    console.log(`✅ Deleted ${deletedTokens.count} verification tokens`);

    console.log('🎉 Database cleanup completed successfully!');
    
    // Summary
    const totalDeleted = 
      deletedAdCampaigns.count + 
      deletedAnalytics.count + 
      deletedSchedules.count + 
      deletedPosts.count + 
      deletedCatalogueItems.count + 
      deletedBusinesses.count + 
      deletedSessions.count + 
      deletedAccounts.count + 
      deletedUsers.count + 
      deletedTokens.count;
    
    console.log(`\n📊 CLEANUP SUMMARY:`);
    console.log(`Total records deleted: ${totalDeleted}`);
    console.log(`- Ad Campaigns: ${deletedAdCampaigns.count}`);
    console.log(`- Analytics Snapshots: ${deletedAnalytics.count}`);
    console.log(`- Schedules: ${deletedSchedules.count}`);
    console.log(`- Posts: ${deletedPosts.count}`);
    console.log(`- Catalogue Items: ${deletedCatalogueItems.count}`);
    console.log(`- Businesses: ${deletedBusinesses.count}`);
    console.log(`- Sessions: ${deletedSessions.count}`);
    console.log(`- Accounts: ${deletedAccounts.count}`);
    console.log(`- Users: ${deletedUsers.count}`);
    console.log(`- Verification Tokens: ${deletedTokens.count}`);
    
  } catch (error) {
    console.error('❌ Error during database cleanup:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
    console.log('🔌 Database connection closed');
  }
}

// Execute the cleanup
cleanDatabase()
  .then(() => {
    console.log('✨ Database cleanup process completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Database cleanup failed:', error);
    process.exit(1);
  });
