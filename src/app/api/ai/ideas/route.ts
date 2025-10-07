import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { 
  getAllTrendingData, 
  getIndustryTrends, 
  getWeatherContext 
} from '@/lib/trending-data'

const prisma = new PrismaClient()

// Enhanced helper function to get current time context with real-time trending data
async function getEnhancedTimeContext() {
  const now = new Date()
  const hour = now.getHours()
  const day = now.getDay() // 0 = Sunday, 1 = Monday, etc.
  const month = now.getMonth() // 0 = January, 1 = February, etc.
  const date = now.getDate()
  
  let timeOfDay = 'morning'
  if (hour >= 12 && hour < 17) timeOfDay = 'afternoon'
  else if (hour >= 17) timeOfDay = 'evening'
  
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                     'July', 'August', 'September', 'October', 'November', 'December']
  
  // Get real-time trending data from external sources
  let trendingData
  try {
    trendingData = await getAllTrendingData()
  } catch (error) {
    console.error('Error fetching trending data:', error)
    // Fallback to static data
    trendingData = {
      trends: getCurrentTrendingTopics(month, date),
      events: getUpcomingEvents(month, date),
      movies: [],
      sports: []
    }
  }
  
  const seasonalContext = getSeasonalContext(month)
  const weatherContext = await getWeatherContext()
  
  return {
    timeOfDay,
    dayName: dayNames[day],
    monthName: monthNames[month],
    date,
    isWeekend: day === 0 || day === 6,
    trendingTopics: trendingData.trends,
    upcomingEvents: trendingData.events,
    upcomingMovies: trendingData.movies,
    upcomingSports: trendingData.sports,
    seasonalContext,
    weatherContext,
    isHoliday: checkIfHoliday(month, date)
  }
}

// Legacy function for backward compatibility
function getTimeContext() {
  const now = new Date()
  const hour = now.getHours()
  const day = now.getDay() // 0 = Sunday, 1 = Monday, etc.
  const month = now.getMonth() // 0 = January, 1 = February, etc.
  const date = now.getDate()
  
  let timeOfDay = 'morning'
  if (hour >= 12 && hour < 17) timeOfDay = 'afternoon'
  else if (hour >= 17) timeOfDay = 'evening'
  
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                     'July', 'August', 'September', 'October', 'November', 'December']
  
  // Get current trending topics and events
  const trendingTopics = getCurrentTrendingTopics(month, date)
  const upcomingEvents = getUpcomingEvents(month, date)
  const seasonalContext = getSeasonalContext(month)
  
  return {
    timeOfDay,
    dayName: dayNames[day],
    monthName: monthNames[month],
    date,
    isWeekend: day === 0 || day === 6,
    trendingTopics,
    upcomingEvents,
    seasonalContext,
    isHoliday: checkIfHoliday(month, date)
  }
}

// Get current trending topics based on the month and current affairs
function getCurrentTrendingTopics(month: number, date: number) {
  const currentYear = new Date().getFullYear()
  const topics = []
  
  // October 2025 specific trends
  if (month === 9) { // October (0-indexed)
    topics.push(
      { topic: 'Sustainability', hashtags: ['#Sustainability', '#EcoFriendly', '#GreenBusiness'], relevance: 'high' },
      { topic: 'Digital Transformation', hashtags: ['#DigitalTransformation', '#AI', '#Innovation'], relevance: 'high' },
      { topic: 'Remote Work Culture', hashtags: ['#RemoteWork', '#WorkLifeBalance', '#FutureOfWork'], relevance: 'medium' },
      { topic: 'Mental Health Awareness', hashtags: ['#MentalHealthAwareness', '#Wellness', '#SelfCare'], relevance: 'high' },
      { topic: 'Small Business Support', hashtags: ['#SmallBusiness', '#LocalBusiness', '#SupportLocal'], relevance: 'high' }
    )
  }
  
  // Add more months as needed
  // November trends
  if (month === 10) {
    topics.push(
      { topic: 'Holiday Shopping', hashtags: ['#HolidayShopping', '#BlackFriday', '#SmallBusinessSaturday'], relevance: 'high' },
      { topic: 'Gratitude', hashtags: ['#Gratitude', '#Thankful', '#Thanksgiving'], relevance: 'high' },
      { topic: 'Year-End Planning', hashtags: ['#YearEndPlanning', '#Goals2026', '#Reflection'], relevance: 'medium' }
    )
  }
  
  // December trends
  if (month === 11) {
    topics.push(
      { topic: 'Holiday Celebrations', hashtags: ['#HolidaySpirit', '#Christmas', '#NewYear'], relevance: 'high' },
      { topic: 'Gift Giving', hashtags: ['#GiftIdeas', '#HolidayGifts', '#LocalGifts'], relevance: 'high' },
      { topic: 'Year in Review', hashtags: ['#2025Recap', '#YearInReview', '#Achievements'], relevance: 'medium' }
    )
  }
  
  return topics
}

// Get upcoming festivals, sports events, and holidays
function getUpcomingEvents(month: number, date: number) {
  const events = []
  
  // October 2025 events
  if (month === 9) {
    events.push(
      { name: 'World Mental Health Day', date: '10/10', type: 'awareness', hashtags: ['#WorldMentalHealthDay', '#MentalHealthMatters'] },
      { name: 'Halloween', date: '10/31', type: 'holiday', hashtags: ['#Halloween', '#SpookySeason', '#TrickOrTreat'] },
      { name: 'Breast Cancer Awareness Month', date: 'All October', type: 'awareness', hashtags: ['#BreastCancerAwareness', '#PinkOctober'] },
      { name: 'Small Business Month', date: 'All October', type: 'business', hashtags: ['#SmallBusinessMonth', '#SupportSmallBusiness'] }
    )
  }
  
  // November 2025 events
  if (month === 10) {
    events.push(
      { name: 'Black Friday', date: '11/29', type: 'shopping', hashtags: ['#BlackFriday', '#BlackFridayDeals', '#Shopping'] },
      { name: 'Small Business Saturday', date: '11/30', type: 'business', hashtags: ['#SmallBusinessSaturday', '#ShopSmall', '#SupportLocal'] },
      { name: 'Thanksgiving', date: '11/28', type: 'holiday', hashtags: ['#Thanksgiving', '#Grateful', '#ThankfulThursday'] },
      { name: 'Movember', date: 'All November', type: 'awareness', hashtags: ['#Movember', '#MensHealth', '#MustacheForACause'] }
    )
  }
  
  // December 2025 events
  if (month === 11) {
    events.push(
      { name: 'Christmas', date: '12/25', type: 'holiday', hashtags: ['#Christmas', '#ChristmasSpirit', '#HolidayJoy'] },
      { name: 'New Year\'s Eve', date: '12/31', type: 'holiday', hashtags: ['#NewYearsEve', '#2026Goals', '#NewBeginnings'] },
      { name: 'Hanukkah', date: '12/25-1/2', type: 'holiday', hashtags: ['#Hanukkah', '#FestivalOfLights', '#HanukkahCelebration'] },
      { name: 'Kwanzaa', date: '12/26-1/1', type: 'holiday', hashtags: ['#Kwanzaa', '#Unity', '#Heritage'] }
    )
  }
  
  return events
}

// Get seasonal context for better content personalization
function getSeasonalContext(month: number) {
  if (month >= 2 && month <= 4) { // March-May
    return {
      season: 'Spring',
      themes: ['renewal', 'growth', 'fresh starts', 'blooming'],
      colors: ['green', 'pink', 'yellow', 'light blue'],
      activities: ['spring cleaning', 'gardening', 'outdoor activities', 'fresh menu items']
    }
  } else if (month >= 5 && month <= 7) { // June-August
    return {
      season: 'Summer',
      themes: ['vacation', 'relaxation', 'outdoor fun', 'sunshine'],
      colors: ['bright yellow', 'orange', 'turquoise', 'coral'],
      activities: ['beach trips', 'BBQs', 'summer sales', 'outdoor dining']
    }
  } else if (month >= 8 && month <= 10) { // September-November
    return {
      season: 'Fall',
      themes: ['harvest', 'cozy', 'back to school', 'preparation'],
      colors: ['orange', 'red', 'brown', 'gold'],
      activities: ['pumpkin spice', 'fall fashion', 'comfort food', 'holiday prep']
    }
  } else { // December-February
    return {
      season: 'Winter',
      themes: ['warmth', 'comfort', 'celebration', 'reflection'],
      colors: ['deep red', 'green', 'gold', 'silver'],
      activities: ['holiday shopping', 'cozy indoors', 'comfort food', 'new year planning']
    }
  }
}

// Check if current date is a holiday
function checkIfHoliday(month: number, date: number) {
  const holidays = [
    { month: 0, date: 1, name: 'New Year\'s Day' },
    { month: 1, date: 14, name: 'Valentine\'s Day' },
    { month: 2, date: 17, name: 'St. Patrick\'s Day' },
    { month: 3, date: 22, name: 'Earth Day' },
    { month: 4, date: 11, name: 'Mother\'s Day' }, // Second Sunday in May (approximate)
    { month: 5, date: 15, name: 'Father\'s Day' }, // Third Sunday in June (approximate)
    { month: 6, date: 4, name: 'Independence Day' },
    { month: 8, date: 2, name: 'Labor Day' }, // First Monday in September (approximate)
    { month: 9, date: 31, name: 'Halloween' },
    { month: 10, date: 28, name: 'Thanksgiving' }, // Fourth Thursday in November (approximate)
    { month: 11, date: 25, name: 'Christmas' }
  ]
  
  const holiday = holidays.find(h => h.month === month && h.date === date)
  return holiday ? holiday.name : false
}

// Helper function to extract product image data
function getProductImageData(product: any) {
  if (!product) return null
  
  // Check if product has image data (base64) or URL
  if (product.imageData && product.imageType) {
    return {
      data: product.imageData,
      url: null,
      type: product.imageType,
      name: product.imageName || `${product.name}.jpg`
    }
  } else if (product.imageUrl) {
    return {
      data: null,
      url: product.imageUrl,
      type: 'image/jpeg',
      name: product.imageName || `${product.name}.jpg`
    }
  }
  
  return null
}

// Enhanced customer cohort analysis
function analyzeCustomerCohort(business: any) {
  const cohort = {
    demographics: extractDemographics(business.targetAudience),
    psychographics: extractPsychographics(business),
    businessContext: extractBusinessContext(business),
    contentPreferences: extractContentPreferences(business),
    engagementStyle: determineEngagementStyle(business)
  }
  
  return cohort
}

function extractDemographics(targetAudience: string) {
  const demographics = {
    ageRange: 'general',
    profession: 'general',
    lifestyle: 'general',
    location: 'general'
  }
  
  const text = targetAudience.toLowerCase()
  
  // Age detection
  if (text.includes('teen') || text.includes('young') || text.includes('18-25') || text.includes('gen z')) {
    demographics.ageRange = 'young_adults'
  } else if (text.includes('millennial') || text.includes('25-40') || text.includes('30s')) {
    demographics.ageRange = 'millennials'
  } else if (text.includes('middle-aged') || text.includes('40-60') || text.includes('gen x')) {
    demographics.ageRange = 'middle_aged'
  } else if (text.includes('senior') || text.includes('60+') || text.includes('boomer')) {
    demographics.ageRange = 'seniors'
  }
  
  // Profession detection
  if (text.includes('professional') || text.includes('executive') || text.includes('manager')) {
    demographics.profession = 'professionals'
  } else if (text.includes('student') || text.includes('college')) {
    demographics.profession = 'students'
  } else if (text.includes('parent') || text.includes('family')) {
    demographics.profession = 'parents'
  } else if (text.includes('entrepreneur') || text.includes('business owner')) {
    demographics.profession = 'entrepreneurs'
  }
  
  return demographics
}

function extractPsychographics(business: any) {
  const psychographics = {
    values: [] as string[],
    interests: [] as string[],
    painPoints: [] as string[],
    motivations: [] as string[]
  }
  
  const description = business.description?.toLowerCase() || ''
  const targetAudience = business.targetAudience?.toLowerCase() || ''
  const challenges = business.mainChallenges || []
  
  // Extract values
  if (description.includes('quality') || description.includes('premium')) {
    psychographics.values.push('quality')
  }
  if (description.includes('sustainable') || description.includes('eco')) {
    psychographics.values.push('sustainability')
  }
  if (description.includes('convenient') || description.includes('fast')) {
    psychographics.values.push('convenience')
  }
  if (description.includes('affordable') || description.includes('budget')) {
    psychographics.values.push('value')
  }
  
  // Extract interests based on industry and description
  if (business.industry?.toLowerCase().includes('fitness') || description.includes('health')) {
    psychographics.interests.push('health', 'fitness', 'wellness')
  }
  if (business.industry?.toLowerCase().includes('food') || description.includes('food')) {
    psychographics.interests.push('food', 'dining', 'cooking')
  }
  if (business.industry?.toLowerCase().includes('technology')) {
    psychographics.interests.push('technology', 'innovation', 'digital')
  }
  
  return psychographics
}

function extractBusinessContext(business: any) {
  return {
    size: business.businessSize || 'unknown',
    budget: business.budgetRange || 'unknown',
    timeCommitment: business.timeCommitment || 'unknown',
    socialPresence: business.currentSocialPresence || [],
    goals: business.socialGoals || [],
    contentTypes: business.contentTypes || []
  }
}

function extractContentPreferences(business: any) {
  const preferences = {
    tone: 'professional',
    style: 'informative',
    frequency: 'moderate',
    formats: []
  }
  
  const contentTypes = business.contentTypes || []
  const industry = business.industry?.toLowerCase() || ''
  
  // Determine tone based on industry and target audience
  if (industry.includes('beauty') || industry.includes('fashion') || industry.includes('lifestyle')) {
    preferences.tone = 'trendy'
  } else if (industry.includes('fitness') || industry.includes('wellness')) {
    preferences.tone = 'motivational'
  } else if (industry.includes('food') || industry.includes('restaurant')) {
    preferences.tone = 'friendly'
  } else if (industry.includes('technology') || industry.includes('professional')) {
    preferences.tone = 'professional'
  }
  
  // Determine style based on content preferences
  if (contentTypes.includes('Educational content')) {
    preferences.style = 'educational'
  } else if (contentTypes.includes('Behind-the-scenes')) {
    preferences.style = 'authentic'
  } else if (contentTypes.includes('Promotional offers')) {
    preferences.style = 'promotional'
  }
  
  return preferences
}

function determineEngagementStyle(business: any) {
  const goals = business.socialGoals || []
  const challenges = business.mainChallenges || []
  
  let style = 'balanced'
  
  if (goals.includes('Build community')) {
    style = 'community_focused'
  } else if (goals.includes('Generate leads') || goals.includes('Boost sales')) {
    style = 'conversion_focused'
  } else if (goals.includes('Increase brand awareness')) {
    style = 'awareness_focused'
  }
  
  return style
}

// Simplified and more robust personalized ideas generation
async function generateEnhancedPersonalizedIdeas(business: any, catalogueItems: any[], timeContext: any) {
  const ideas = []
  
  try {
    // Always ensure we have at least one product-focused idea if catalogue exists
    if (catalogueItems.length > 0) {
      // Product spotlight idea - guaranteed to work
      const randomProduct = catalogueItems[Math.floor(Math.random() * catalogueItems.length)]
      ideas.push({
        title: `${timeContext.dayName} Spotlight: ${randomProduct.name}`,
        caption: `✨ ${timeContext.dayName} spotlight on our ${randomProduct.name}! ${randomProduct.description || 'One of our most popular offerings.'} ${randomProduct.price ? `Starting at $${randomProduct.price}.` : ''} Perfect for ${business.targetAudience || 'our customers'}! What questions do you have about this ${randomProduct.category || 'offering'}?`,
        hashtags: `#${timeContext.dayName}Spotlight #${randomProduct.name.replace(/\s+/g, '')} #${randomProduct.category || 'Featured'} #${business.industry.replace(/\s+/g, '')} #Quality #${timeContext.timeOfDay}Vibes #CustomerFavorite #Local #SmallBusiness`,
        type: 'product_spotlight',
        productId: randomProduct.id,
        productImage: getProductImageData(randomProduct)
      })
      
      // Behind the scenes with product if we have more than one product
      if (catalogueItems.length > 1) {
        const behindScenesProduct = catalogueItems.find(p => p.id !== randomProduct.id) || catalogueItems[0]
        ideas.push({
          title: `Behind the Scenes: Creating ${behindScenesProduct.name}`,
          caption: `👀 Ever wondered how we create our ${behindScenesProduct.name}? Here's a peek behind the scenes! ${behindScenesProduct.description || 'Each one is crafted with care and attention to detail.'} This ${timeContext.seasonalContext?.season || 'season'}, we're especially focused on quality in everything we do. What would you like to see more of?`,
          hashtags: `#BehindTheScenes #${behindScenesProduct.name.replace(/\s+/g, '')} #Craftsmanship #Process #TeamWork #Quality #${business.industry.replace(/\s+/g, '')} #Passion #MadeWithLove #SmallBusiness`,
          type: 'behind_scenes',
          productId: behindScenesProduct.id,
          productImage: getProductImageData(behindScenesProduct)
        })
      }
    }
    
    // Business-focused idea (always works)
    const businessIdea = {
      title: `${timeContext.dayName} Business Update`,
      caption: `🏢 ${timeContext.dayName} update from ${business.name}! ${business.description.split('.')[0]}. We're passionate about serving ${business.targetAudience || 'our community'} and always looking for ways to improve. ${timeContext.isWeekend ? 'Hope you\'re having a great weekend!' : 'What can we help you with this week?'} 💼`,
      hashtags: `#${timeContext.dayName}Update #${business.name.replace(/\s+/g, '')} #${business.industry.replace(/\s+/g, '')} #Community #LocalBusiness #CustomerFirst #Quality #Service #SmallBusiness #Passionate`,
      type: 'business_update'
    }
    
    ideas.push(businessIdea)
    
    // Ensure we have exactly 3 ideas
    while (ideas.length < 3) {
      if (catalogueItems.length > 0) {
        // Add another product-focused idea
        const anotherProduct = catalogueItems[Math.floor(Math.random() * catalogueItems.length)]
        ideas.push({
          title: `Customer Favorite: ${anotherProduct.name}`,
          caption: `⭐ Customer favorite alert! Our ${anotherProduct.name} has been getting amazing reviews. ${anotherProduct.description || 'Customers love the quality and value.'} ${anotherProduct.price ? `Available for $${anotherProduct.price}.` : ''} Have you tried it yet? Let us know what you think! 🌟`,
          hashtags: `#CustomerFavorite #${anotherProduct.name.replace(/\s+/g, '')} #Reviews #Quality #${business.industry.replace(/\s+/g, '')} #HappyCustomers #Testimonial #LocalBusiness #SmallBusiness #Community`,
          type: 'customer_favorite',
          productId: anotherProduct.id,
          productImage: getProductImageData(anotherProduct)
        })
      } else {
        // Generic business idea
        ideas.push({
          title: `Thank You ${timeContext.dayName}!`,
          caption: `❤️ Thank you to our amazing community for your continued support! ${business.description.split('.')[0]} and we're grateful to serve ${business.targetAudience || 'you'}. Your feedback and loyalty mean everything to us. What's one thing you'd like to see from us? 🙏`,
          hashtags: `#ThankYou #Community #Grateful #${business.name.replace(/\s+/g, '')} #${business.industry.replace(/\s+/g, '')} #CustomerLove #LocalSupport #SmallBusiness #Appreciation #Feedback`,
          type: 'gratitude'
        })
      }
    }
    
  } catch (error) {
    console.error('Error in enhanced personalization:', error)
    // Fallback to basic personalized ideas
    return generateBasicPersonalizedIdeas(business, catalogueItems, timeContext)
  }
  
  return ideas.slice(0, 3) // Ensure exactly 3 ideas
}

// Fallback function for basic personalization
function generateBasicPersonalizedIdeas(business: any, catalogueItems: any[], timeContext: any) {
  const ideas = []
  
  if (catalogueItems.length > 0) {
    const randomItem = catalogueItems[Math.floor(Math.random() * catalogueItems.length)]
    ideas.push({
      title: `Featured: ${randomItem.name}`,
      caption: `✨ Check out our ${randomItem.name}! ${randomItem.description || 'A great choice for our customers.'} ${randomItem.price ? `Available for $${randomItem.price}.` : ''} What do you think?`,
      hashtags: `#Featured #${randomItem.name.replace(/\s+/g, '')} #${business.industry.replace(/\s+/g, '')} #Quality #LocalBusiness`,
      type: 'simple_product',
      productId: randomItem.id,
      productImage: getProductImageData(randomItem)
    })
  }
  
  ideas.push({
    title: `${timeContext.dayName} from ${business.name}`,
    caption: `🌟 Happy ${timeContext.dayName} from all of us at ${business.name}! ${business.description.split('.')[0]}. Thanks for being part of our community!`,
    hashtags: `#${timeContext.dayName} #${business.name.replace(/\s+/g, '')} #Community #LocalBusiness #ThankYou`,
    type: 'simple_greeting'
  })
  
  ideas.push({
    title: 'We Love Our Customers!',
    caption: `❤️ Our customers are the best! Thank you for choosing ${business.name} for your ${business.industry.toLowerCase()} needs. Your support means everything to us!`,
    hashtags: `#CustomerLove #${business.name.replace(/\s+/g, '')} #ThankYou #Community #LocalBusiness`,
    type: 'simple_appreciation'
  })
  
  return ideas
}

// Legacy helper function to generate personalized content based on catalogue
function generatePersonalizedIdeas(business: any, catalogueItems: any[], timeContext: any) {
  const ideas = []
  const cohort = analyzeCustomerCohort(business)
  
  // Generate trending topic content
  const trendingIdea = generateTrendingContent(business, catalogueItems, timeContext, cohort)
  if (trendingIdea) ideas.push(trendingIdea)
  
  // Generate event-based content
  const eventIdea = generateEventBasedContent(business, catalogueItems, timeContext, cohort)
  if (eventIdea) ideas.push(eventIdea)
  
  if (catalogueItems.length > 0) {
    // Product/Service spotlight with cohort personalization
    const randomItem = catalogueItems[Math.floor(Math.random() * catalogueItems.length)]
    const cohortMessage = getCohortPersonalizedMessage(cohort, randomItem)
    
    ideas.push({
      title: `${timeContext.dayName} Spotlight: ${randomItem.name}`,
      caption: `✨ ${timeContext.dayName} spotlight on our ${randomItem.name}! ${randomItem.description || 'One of our most popular offerings.'} ${randomItem.price ? `Starting at $${randomItem.price}` : ''} ${cohortMessage} What questions do you have about this ${randomItem.category || 'offering'}?`,
      hashtags: `#${timeContext.dayName}Spotlight #${randomItem.name.replace(/\s+/g, '')} #${randomItem.category || 'Featured'} #${business.industry.replace(/\s+/g, '')} #Quality #${timeContext.timeOfDay}Vibes #CustomerFavorite #Local #SmallBusiness #Featured`
    })
    
    // Behind the scenes with seasonal context
    const seasonalContext = timeContext.seasonalContext
    ideas.push({
      title: `Behind the Scenes: Creating ${randomItem.name}`,
      caption: `👀 Ever wondered how we create our ${randomItem.name}? Here's a peek behind the scenes! ${randomItem.description || 'Each one is crafted with care and attention to detail.'} This ${seasonalContext.season.toLowerCase()}, we're especially focused on ${seasonalContext.themes[0]} in everything we do. What would you like to see more of?`,
      hashtags: `#BehindTheScenes #${randomItem.name.replace(/\s+/g, '')} #Craftsmanship #Process #TeamWork #Quality #${business.industry.replace(/\s+/g, '')} #Passion #MadeWithLove #SmallBusiness #${seasonalContext.season}`
    })
    
    // Customer testimonial with demographic targeting
    const testimonialItem = catalogueItems[Math.floor(Math.random() * catalogueItems.length)]
    const demographicContext = getDemographicContext(cohort.demographics)
    
    ideas.push({
      title: `Customer Love: ${testimonialItem.name}`,
      caption: `❤️ "Just tried the ${testimonialItem.name} and it exceeded my expectations! ${testimonialItem.description || 'Absolutely amazing quality.'}" - ${demographicContext.customerType}. Stories like this make our ${timeContext.timeOfDay} brighter! ${demographicContext.callToAction} 🌟`,
      hashtags: `#CustomerLove #${testimonialItem.name.replace(/\s+/g, '')} #Testimonial #HappyCustomers #Quality #${business.industry.replace(/\s+/g, '')} #Reviews #Satisfaction #Community #ThankYou`
    })
  }
  
  // Time-based contextual ideas with cohort personalization
  if (timeContext.timeOfDay === 'morning') {
    const morningMessage = getMorningMessage(cohort, timeContext)
    ideas.push({
      title: `Good Morning from ${business.name}!`,
      caption: `☀️ Good morning! ${morningMessage} ${business.description.split('.')[0]}. ${timeContext.isWeekend ? 'Hope you\'re enjoying your weekend!' : 'Ready to make this week amazing!'} What are your plans for today?`,
      hashtags: `#GoodMorning #${timeContext.dayName}Vibes #${business.industry.replace(/\s+/g, '')} #NewDay #Motivation #Community #${business.name.replace(/\s+/g, '')} #LocalBusiness #StartYourDay #Positive`
    })
  } else if (timeContext.timeOfDay === 'evening') {
    ideas.push({
      title: `${timeContext.dayName} Evening Reflection`,
      caption: `🌅 As we wrap up this ${timeContext.dayName}, we're grateful for our amazing community! ${business.description.split('.')[0]} and we love being part of your ${timeContext.dayName}. How was your day? Share with us below! ✨`,
      hashtags: `#${timeContext.dayName}Evening #Grateful #Community #Reflection #${business.industry.replace(/\s+/g, '')} #ThankYou #LocalSupport #EndOfDay #Blessed #${business.name.replace(/\s+/g, '')}`
    })
  }
  
  // Industry-specific seasonal content
  const seasonalIdea = generateSeasonalContent(business, timeContext)
  if (seasonalIdea) ideas.push(seasonalIdea)
  
  return ideas
}

// Generate content based on trending topics
function generateTrendingContent(business: any, catalogueItems: any[], timeContext: any, cohort: any) {
  const relevantTopics = timeContext.trendingTopics.filter((topic: any) => topic.relevance === 'high')
  if (relevantTopics.length === 0) return null
  
  const topic = relevantTopics[Math.floor(Math.random() * relevantTopics.length)]
  const industryConnection = getIndustryTopicConnection(business.industry, topic.topic)
  
  if (!industryConnection) return null
  
  const productConnection = catalogueItems.length > 0 ? 
    `Our ${catalogueItems[0].name} ${industryConnection.productContext}` : 
    `We ${industryConnection.businessContext}`
  
  return {
    title: `Trending Now: ${topic.topic} & Your Business`,
    caption: `🔥 ${topic.topic} is trending, and here's how it connects to what we do! ${productConnection} ${industryConnection.callToAction} What's your take on this trend?`,
    hashtags: `${topic.hashtags.join(' ')} #${business.industry.replace(/\s+/g, '')} #TrendingNow #Innovation #Community #${business.name.replace(/\s+/g, '')}`
  }
}

// Generate content based on upcoming events
function generateEventBasedContent(business: any, catalogueItems: any[], timeContext: any, cohort: any) {
  if (timeContext.upcomingEvents.length === 0) return null
  
  const event = timeContext.upcomingEvents[Math.floor(Math.random() * timeContext.upcomingEvents.length)]
  const eventConnection = getEventBusinessConnection(business.industry, event, catalogueItems)
  
  if (!eventConnection) return null
  
  return {
    title: `${event.name} Special`,
    caption: `${eventConnection.emoji} ${event.name} is ${eventConnection.timing}! ${eventConnection.message} ${eventConnection.offer} ${eventConnection.callToAction}`,
    hashtags: `${event.hashtags.join(' ')} #${business.industry.replace(/\s+/g, '')} #SpecialEvent #Community #${business.name.replace(/\s+/g, '')}`
  }
}

// Get industry-topic connections
function getIndustryTopicConnection(industry: string, topic: string) {
  const connections: any = {
    'Sustainability': {
      'Restaurant/Food Service': {
        productContext: 'is made with locally-sourced, sustainable ingredients',
        businessContext: 'prioritize eco-friendly practices in our kitchen',
        callToAction: 'Join us in supporting sustainable dining!'
      },
      'Retail/E-commerce': {
        productContext: 'is crafted from sustainable materials',
        businessContext: 'are committed to eco-friendly fashion',
        callToAction: 'Shop sustainably with us!'
      },
      'default': {
        productContext: 'supports sustainable practices',
        businessContext: 'believe in sustainable business practices',
        callToAction: 'Let\'s build a sustainable future together!'
      }
    },
    'Digital Transformation': {
      'Technology': {
        productContext: 'leverages cutting-edge digital solutions',
        businessContext: 'are at the forefront of digital innovation',
        callToAction: 'Ready to transform your digital presence?'
      },
      'Professional Services': {
        productContext: 'incorporates the latest digital tools',
        businessContext: 'help businesses navigate digital transformation',
        callToAction: 'Let\'s digitize your business processes!'
      },
      'default': {
        productContext: 'benefits from digital innovation',
        businessContext: 'embrace digital transformation',
        callToAction: 'Join us in the digital revolution!'
      }
    }
  }
  
  const topicConnections = connections[topic]
  if (!topicConnections) return null
  
  return topicConnections[industry] || topicConnections['default']
}

// Get event-business connections
function getEventBusinessConnection(industry: string, event: any, catalogueItems: any[]) {
  const eventConnections: any = {
    'Halloween': {
      'Restaurant/Food Service': {
        emoji: '🎃',
        timing: 'coming up',
        message: 'Get ready for spooky flavors and Halloween specials!',
        offer: catalogueItems.length > 0 ? `Try our special Halloween twist on ${catalogueItems[0].name}!` : 'Check out our Halloween menu!',
        callToAction: 'What\'s your favorite Halloween treat?'
      },
      'Retail/E-commerce': {
        emoji: '👻',
        timing: 'approaching fast',
        message: 'Time to get your Halloween look ready!',
        offer: catalogueItems.length > 0 ? `Our ${catalogueItems[0].name} is perfect for your Halloween style!` : 'Shop our Halloween collection!',
        callToAction: 'What\'s your Halloween costume this year?'
      },
      'default': {
        emoji: '🎃',
        timing: 'just around the corner',
        message: 'We\'re getting into the Halloween spirit!',
        offer: 'Special Halloween promotions coming soon!',
        callToAction: 'How are you celebrating Halloween?'
      }
    },
    'Black Friday': {
      'Retail/E-commerce': {
        emoji: '🛍️',
        timing: 'almost here',
        message: 'The biggest shopping day of the year is coming!',
        offer: catalogueItems.length > 0 ? `Get ready for amazing deals on ${catalogueItems[0].name} and more!` : 'Incredible deals coming your way!',
        callToAction: 'What\'s on your Black Friday wishlist?'
      },
      'default': {
        emoji: '💰',
        timing: 'approaching',
        message: 'Black Friday deals are coming!',
        offer: 'Stay tuned for special offers!',
        callToAction: 'What deals are you most excited about?'
      }
    }
  }
  
  const eventConnection = eventConnections[event.name]
  if (!eventConnection) return null
  
  return eventConnection[industry] || eventConnection['default']
}

// Get cohort-personalized messages
function getCohortPersonalizedMessage(cohort: any, item: any) {
  const demographics = cohort.demographics
  const preferences = cohort.contentPreferences
  
  if (demographics.ageRange === 'young_adults') {
    return `Perfect for your busy lifestyle!`
  } else if (demographics.ageRange === 'millennials') {
    return `Great for balancing work and personal time!`
  } else if (demographics.profession === 'professionals') {
    return `Ideal for the professional who values quality!`
  } else if (demographics.profession === 'parents') {
    return `Family-friendly and convenient!`
  }
  
  return `Perfect for your ${cohort.contentPreferences.tone} lifestyle!`
}

// Get demographic context for testimonials
function getDemographicContext(demographics: any) {
  const contexts = {
    'young_adults': {
      customerType: 'Sarah, 24',
      callToAction: 'Tag a friend who needs to try this!'
    },
    'millennials': {
      customerType: 'Mike, 32',
      callToAction: 'Share your experience with us!'
    },
    'professionals': {
      customerType: 'Jennifer, Executive',
      callToAction: 'What\'s your professional recommendation?'
    },
    'parents': {
      customerType: 'Lisa, Mom of 2',
      callToAction: 'Perfect for busy families like yours!'
    },
    'default': {
      customerType: 'Happy Customer',
      callToAction: 'Share your experience with us!'
    }
  }
  
  return contexts[demographics.ageRange as keyof typeof contexts] || contexts.default
}

// Get morning messages based on cohort
function getMorningMessage(cohort: any, timeContext: any) {
  const demographics = cohort.demographics
  
  if (demographics.profession === 'professionals') {
    return `Starting your ${timeContext.dayName} with productivity in mind?`
  } else if (demographics.profession === 'parents') {
    return `Getting the family ready for another great ${timeContext.dayName}?`
  } else if (demographics.ageRange === 'young_adults') {
    return `Ready to make this ${timeContext.dayName} amazing?`
  }
  
  return `Starting your ${timeContext.dayName} right with`
}

// Enhanced helper functions for new content generation

// Generate enhanced trending content with industry-specific trends
function generateEnhancedTrendingContent(business: any, catalogueItems: any[], timeContext: any, cohort: any, industryTrends: any[], usedProducts: Set<string>) {
  const allTrends = [...timeContext.trendingTopics, ...industryTrends]
  const relevantTopics = allTrends.filter((topic: any) => topic.relevance === 'high')
  
  if (relevantTopics.length === 0) return null
  
  const topic = relevantTopics[Math.floor(Math.random() * relevantTopics.length)]
  const industryConnection = getIndustryTopicConnection(business.industry, topic.topic)
  
  if (!industryConnection) return null
  
  // Only include products if they're genuinely relevant to the trending topic and not already used
  let productConnection = `We ${industryConnection.businessContext}`
  let selectedProductId = null
  
  if (catalogueItems.length > 0) {
    const availableProducts = catalogueItems.filter(p => !usedProducts.has(p.id))
    const trendingTitle = `Trending: ${topic.topic}`
    const trendingContent = `trending ${topic.topic.toLowerCase()} business connection`
    const relevantProducts = findMostRelevantProducts(availableProducts, timeContext, business.industry, trendingTitle, trendingContent)
    
    if (relevantProducts.length > 0) {
      const selectedProduct = relevantProducts[0]
      productConnection = `Our ${selectedProduct.name} ${industryConnection.productContext}`
      selectedProductId = selectedProduct.id
    }
  }
  
  return {
    title: `🔥 Trending: ${topic.topic} & Your Business`,
    caption: `${topic.topic} is trending right now, and here's how it connects to what we do! ${productConnection} ${industryConnection.callToAction} What's your take on this trend?`,
    hashtags: `${topic.hashtags.join(' ')} #${business.industry.replace(/\s+/g, '')} #TrendingNow #Innovation #Community #${business.name.replace(/\s+/g, '')}`,
    type: 'enhanced_trending',
    productId: selectedProductId,
    productImage: selectedProductId ? getProductImageData(catalogueItems.find(p => p.id === selectedProductId)) : null
  }
}

// Generate enhanced event-based content
function generateEnhancedEventBasedContent(business: any, catalogueItems: any[], timeContext: any, cohort: any, usedProducts: Set<string>) {
  if (timeContext.upcomingEvents.length === 0) return null
  
  const event = timeContext.upcomingEvents[Math.floor(Math.random() * timeContext.upcomingEvents.length)]
  
  // Filter available products for event-based content
  const availableProducts = catalogueItems.filter(p => !usedProducts.has(p.id))
  const eventConnection = getEventBusinessConnection(business.industry, event, availableProducts)
  
  if (!eventConnection) return null
  
  const cohortContext = getCohortEventContext(cohort, event)
  
  // Find relevant product for this event if available
  let selectedProductId = null
  if (availableProducts.length > 0) {
    const eventTitle = `${event.name} Special`
    const eventContent = `${event.name.toLowerCase()} special event celebration`
    const relevantProducts = findMostRelevantProducts(availableProducts, timeContext, business.industry, eventTitle, eventContent)
    
    if (relevantProducts.length > 0) {
      selectedProductId = relevantProducts[0].id
    }
  }
  
  return {
    title: `${event.name} Special`,
    caption: `${eventConnection.emoji} ${event.name} is ${eventConnection.timing}! ${eventConnection.message} ${cohortContext} ${eventConnection.offer} ${eventConnection.callToAction}`,
    hashtags: `${event.hashtags.join(' ')} #${business.industry.replace(/\s+/g, '')} #SpecialEvent #Community #${business.name.replace(/\s+/g, '')}`,
    type: 'enhanced_event',
    productId: selectedProductId,
    productImage: selectedProductId ? getProductImageData(availableProducts.find(p => p.id === selectedProductId)) : null
  }
}

// Generate entertainment content (movies/sports)
function generateEntertainmentContent(business: any, catalogueItems: any[], timeContext: any, cohort: any, usedProducts: Set<string>) {
  const entertainmentOptions = [...timeContext.upcomingMovies, ...timeContext.upcomingSports]
  if (entertainmentOptions.length === 0) return null
  
  const entertainment = entertainmentOptions[Math.floor(Math.random() * entertainmentOptions.length)]
  
  // Filter available products for entertainment content
  const availableProducts = catalogueItems.filter(p => !usedProducts.has(p.id))
  const connection = getEntertainmentBusinessConnection(business.industry, entertainment, availableProducts)
  
  if (!connection) return null
  
  // Find relevant product for this entertainment event if available
  let selectedProductId = null
  if (availableProducts.length > 0) {
    const entertainmentTitle = `${entertainment.title || entertainment.name} Tie-In`
    const entertainmentContent = `${(entertainment.title || entertainment.name).toLowerCase()} entertainment event`
    const relevantProducts = findMostRelevantProducts(availableProducts, timeContext, business.industry, entertainmentTitle, entertainmentContent)
    
    if (relevantProducts.length > 0) {
      selectedProductId = relevantProducts[0].id
    }
  }
  
  return {
    title: `${entertainment.title || entertainment.name} Tie-In`,
    caption: `${connection.emoji} ${entertainment.title || entertainment.name} is ${connection.timing}! ${connection.message} ${connection.offer} ${connection.callToAction}`,
    hashtags: `${entertainment.hashtags.join(' ')} #${business.industry.replace(/\s+/g, '')} #Entertainment #Community #${business.name.replace(/\s+/g, '')}`,
    type: 'entertainment',
    productId: selectedProductId,
    productImage: selectedProductId ? getProductImageData(availableProducts.find(p => p.id === selectedProductId)) : null
  }
}

// Generate weather-based content
function generateWeatherBasedContent(business: any, catalogueItems: any[], timeContext: any, cohort: any, usedProducts: Set<string>) {
  if (!timeContext.weatherContext) return null
  
  const weather = timeContext.weatherContext
  
  // Filter available products for weather-based content
  const availableProducts = catalogueItems.filter(p => !usedProducts.has(p.id))
  const weatherConnection = getWeatherBusinessConnection(business.industry, weather, availableProducts)
  
  if (!weatherConnection) return null
  
  // Find relevant product for this weather context if available
  let selectedProductId = null
  if (availableProducts.length > 0) {
    const weatherTitle = `Perfect ${weather.season} Weather`
    const weatherContent = `${weather.season.toLowerCase()} weather seasonal perfect`
    const relevantProducts = findMostRelevantProducts(availableProducts, timeContext, business.industry, weatherTitle, weatherContent)
    
    if (relevantProducts.length > 0) {
      selectedProductId = relevantProducts[0].id
    }
  }
  
  return {
    title: `Perfect ${weather.season} Weather`,
    caption: `${weatherConnection.emoji} This ${weather.season} weather is perfect for ${weatherConnection.activity}! ${weatherConnection.message} ${weatherConnection.offer} ${weatherConnection.callToAction}`,
    hashtags: `#${weather.season} #PerfectWeather #${business.industry.replace(/\s+/g, '')} #Community #${business.name.replace(/\s+/g, '')}`,
    type: 'weather_based',
    productId: selectedProductId,
    productImage: selectedProductId ? getProductImageData(availableProducts.find(p => p.id === selectedProductId)) : null
  }
}

// Get trending product context
function getTrendingProductContext(item: any, trendingTopics: any[]) {
  if (!trendingTopics || trendingTopics.length === 0) return ''
  
  const relevantTrend = trendingTopics.find((topic: any) => 
    item.description?.toLowerCase().includes(topic.topic.toLowerCase()) ||
    item.category?.toLowerCase().includes(topic.topic.toLowerCase())
  )
  
  if (relevantTrend) {
    return `This aligns perfectly with the trending ${relevantTrend.topic} movement!`
  }
  
  return `This is exactly what's trending right now!`
}

// Get trending theme for business
function getTrendingTheme(trendingTopics: any[], industry: string) {
  if (!trendingTopics || trendingTopics.length === 0) return 'innovation'
  
  const industryRelevantTrends = trendingTopics.filter((topic: any) => 
    topic.category === industry.toLowerCase() || topic.relevance === 'high'
  )
  
  if (industryRelevantTrends.length > 0) {
    return industryRelevantTrends[0].topic.toLowerCase()
  }
  
  return trendingTopics[0]?.topic.toLowerCase() || 'innovation'
}

// Get trending morning topic
function getTrendingMorningTopic(trendingTopics: any[]) {
  if (!trendingTopics || trendingTopics.length === 0) return ''
  
  const morningRelevantTopics = trendingTopics.filter((topic: any) => 
    topic.topic.toLowerCase().includes('wellness') ||
    topic.topic.toLowerCase().includes('productivity') ||
    topic.topic.toLowerCase().includes('motivation')
  )
  
  if (morningRelevantTopics.length > 0) {
    return `Speaking of ${morningRelevantTopics[0].topic.toLowerCase()}, it's trending for good reason!`
  }
  
  return `Did you know ${trendingTopics[0]?.topic} is trending right now?`
}

// Get evening reflection based on trends
function getEveningReflection(trendingTopics: any[], industry: string) {
  if (!trendingTopics || trendingTopics.length === 0) return ''
  
  const reflectiveTopics = trendingTopics.filter((topic: any) => 
    topic.topic.toLowerCase().includes('gratitude') ||
    topic.topic.toLowerCase().includes('reflection') ||
    topic.topic.toLowerCase().includes('community')
  )
  
  if (reflectiveTopics.length > 0) {
    return `Today's trending topic of ${reflectiveTopics[0].topic.toLowerCase()} really resonates with our values.`
  }
  
  return `It's been a day full of ${trendingTopics[0]?.topic.toLowerCase()} discussions.`
}

// Get cohort event context
function getCohortEventContext(cohort: any, event: any) {
  const demographics = cohort.demographics
  
  if (event.type === 'holiday' && demographics.profession === 'parents') {
    return 'Perfect for family celebrations!'
  } else if (event.type === 'business' && demographics.profession === 'professionals') {
    return 'Great opportunity for networking and business growth!'
  } else if (event.type === 'awareness' && demographics.ageRange === 'millennials') {
    return 'A cause that matters to our generation!'
  }
  
  return 'Something we can all get behind!'
}

// Get entertainment business connection with relevance checking
function getEntertainmentBusinessConnection(industry: string, entertainment: any, catalogueItems: any[]) {
  // First check if we have any genuinely relevant products
  const relevantProduct = findRelevantProductForEntertainment(entertainment, catalogueItems, industry)
  
  const connections: any = {
    'movie': {
      'Restaurant/Food Service': {
        emoji: '🍿',
        timing: 'coming soon',
        message: 'Perfect time for a movie night dinner!',
        offer: relevantProduct ? `Try our ${relevantProduct.name} before the show!` : 'Check out our movie night specials!',
        callToAction: 'What\'s your favorite movie snack?'
      },
      'Retail/E-commerce': {
        emoji: '🎬',
        timing: 'hitting theaters',
        message: 'Get your movie premiere look ready!',
        offer: relevantProduct ? `Our ${relevantProduct.name} is perfect for premiere night!` : 'Shop our entertainment collection!',
        callToAction: 'What\'s your movie night style?'
      },
      'default': {
        emoji: '🎭',
        timing: 'creating buzz',
        message: 'Everyone\'s talking about it!',
        offer: 'Join the conversation!',
        callToAction: 'Are you excited to see it?'
      }
    },
    'sports': {
      'Restaurant/Food Service': {
        emoji: '🏆',
        timing: 'game time',
        message: 'Perfect for watching the big game!',
        offer: relevantProduct ? `Our ${relevantProduct.name} is perfect for game day!` : 'Check out our game day menu!',
        callToAction: 'Who are you rooting for?'
      },
      'Fitness': {
        emoji: '💪',
        timing: 'inspiring athletes everywhere',
        message: 'Get motivated by the pros!',
        offer: relevantProduct ? `Train like a champion with our ${relevantProduct.name}!` : 'Get your champion training started!',
        callToAction: 'What\'s your training goal?'
      },
      'default': {
        emoji: '🎯',
        timing: 'bringing excitement',
        message: 'The energy is contagious!',
        offer: 'Join the excitement!',
        callToAction: 'Are you following the action?'
      }
    }
  }
  
  const type = entertainment.genre ? 'movie' : 'sports'
  const typeConnections = connections[type]
  if (!typeConnections) return null
  
  // Only return connection if we have a relevant product or it's a naturally fitting industry
  const industryConnection = typeConnections[industry] || typeConnections['default']
  
  // For sports events, only connect if we have a relevant product or it's a naturally fitting industry
  if (type === 'sports' && !relevantProduct && !['Restaurant/Food Service', 'Fitness', 'Sports'].includes(industry)) {
    return null
  }
  
  return industryConnection
}

// Find genuinely relevant products for entertainment events
function findRelevantProductForEntertainment(entertainment: any, catalogueItems: any[], industry: string) {
  if (!catalogueItems || catalogueItems.length === 0) return null
  
  const eventName = (entertainment.title || entertainment.name || '').toLowerCase()
  const eventType = entertainment.genre ? 'movie' : 'sports'
  
  // Define relevant keywords for different entertainment types
  const relevantKeywords: any = {
    'sports': {
      'f1': ['racing', 'speed', 'formula', 'motorsport', 'automotive', 'car', 'racing gear'],
      'football': ['football', 'game day', 'sports', 'team', 'fan gear', 'jersey'],
      'basketball': ['basketball', 'nba', 'sports', 'team', 'fan gear', 'jersey'],
      'baseball': ['baseball', 'sports', 'team', 'fan gear', 'jersey'],
      'soccer': ['soccer', 'football', 'sports', 'team', 'fan gear', 'jersey'],
      'general_sports': ['sports', 'athletic', 'team', 'fan', 'game day', 'jersey', 'gear']
    },
    'movie': {
      'action': ['action', 'adventure', 'hero', 'superhero'],
      'horror': ['horror', 'scary', 'halloween', 'spooky'],
      'romance': ['romantic', 'date night', 'valentine'],
      'comedy': ['fun', 'party', 'celebration'],
      'general_movie': ['movie', 'cinema', 'entertainment', 'popcorn', 'date night']
    }
  }
  
  // Find specific event keywords
  let eventKeywords: string[] = []
  
  if (eventType === 'sports') {
    if (eventName.includes('f1') || eventName.includes('formula') || eventName.includes('grand prix')) {
      eventKeywords = relevantKeywords.sports.f1
    } else if (eventName.includes('football') || eventName.includes('nfl')) {
      eventKeywords = relevantKeywords.sports.football
    } else if (eventName.includes('basketball') || eventName.includes('nba')) {
      eventKeywords = relevantKeywords.sports.basketball
    } else if (eventName.includes('baseball') || eventName.includes('mlb')) {
      eventKeywords = relevantKeywords.sports.baseball
    } else if (eventName.includes('soccer') || eventName.includes('champions league')) {
      eventKeywords = relevantKeywords.sports.soccer
    } else {
      eventKeywords = relevantKeywords.sports.general_sports
    }
  } else {
    eventKeywords = relevantKeywords.movie.general_movie
  }
  
  // Find products that genuinely match the event
  const relevantProduct = catalogueItems.find(product => {
    const productName = product.name.toLowerCase()
    const productDescription = (product.description || '').toLowerCase()
    const productCategory = (product.category || '').toLowerCase()
    
    // Check for direct keyword matches
    const hasDirectMatch = eventKeywords.some(keyword => 
      productName.includes(keyword) || 
      productDescription.includes(keyword) || 
      productCategory.includes(keyword)
    )
    
    // For F1/racing events, be very specific
    if (eventName.includes('f1') || eventName.includes('formula') || eventName.includes('grand prix')) {
      return hasDirectMatch && (
        productName.includes('racing') || 
        productName.includes('speed') || 
        productName.includes('formula') || 
        productName.includes('motorsport') ||
        productName.includes('automotive') ||
        productCategory.includes('automotive') ||
        productCategory.includes('racing')
      )
    }
    
    return hasDirectMatch
  })
  
  return relevantProduct || null
}

// Get weather business connection
function getWeatherBusinessConnection(industry: string, weather: any, catalogueItems: any[]) {
  const connections: any = {
    'spring': {
      'Restaurant/Food Service': {
        emoji: '🌸',
        activity: 'outdoor dining',
        message: 'Our patio is calling your name!',
        offer: catalogueItems.length > 0 ? `Try our fresh ${catalogueItems[0].name} in the sunshine!` : 'Enjoy our spring menu outside!',
        callToAction: 'Ready for al fresco dining?'
      },
      'Retail/E-commerce': {
        emoji: '🌺',
        activity: 'spring shopping',
        message: 'Time to refresh your wardrobe!',
        offer: catalogueItems.length > 0 ? `Our ${catalogueItems[0].name} is perfect for spring!` : 'Check out our spring collection!',
        callToAction: 'What\'s your spring style?'
      },
      'default': {
        emoji: '🌿',
        activity: 'new beginnings',
        message: 'Fresh starts are in the air!',
        offer: 'Perfect time for something new!',
        callToAction: 'What are you starting fresh?'
      }
    }
  }
  
  const seasonConnections = connections[weather.season]
  if (!seasonConnections) return null
  
  return seasonConnections[industry] || seasonConnections['default']
}

// Helper function to generate seasonal content
function generateSeasonalContent(business: any, timeContext: any) {
  const month = timeContext.monthName.toLowerCase()
  const industry = business.industry.toLowerCase()
  
  // Spring content (March, April, May)
  if (['march', 'april', 'may'].includes(month)) {
    if (industry.includes('restaurant') || industry.includes('food')) {
      return {
        title: 'Spring Fresh Menu',
        caption: `🌸 Spring is here and so are fresh, seasonal flavors! Our ${timeContext.monthName} specials feature the best of spring ingredients. What's your favorite spring flavor? Come taste the season with us! 🌿`,
        hashtags: `#SpringFresh #SeasonalMenu #${timeContext.monthName}Specials #FreshIngredients #SpringFlavors #Restaurant #LocalFood #Seasonal #NewMenu #SpringVibes`
      }
    } else if (industry.includes('retail') || industry.includes('fashion')) {
      return {
        title: 'Spring Collection Launch',
        caption: `🌺 Spring into style! Our new ${timeContext.monthName} collection is here with fresh colors and trending styles. Perfect for the warmer days ahead! What's your spring style? 👗`,
        hashtags: `#SpringCollection #NewArrivals #${timeContext.monthName}Fashion #SpringStyle #FreshLooks #Trending #Fashion #SpringColors #StyleUpdate #NewSeason`
      }
    }
  }
  
  // Add more seasonal content for other months and industries
  return null
}

// New helper functions for enhanced product relevance

// Find most relevant products based on specific idea title and content
function findMostRelevantProducts(catalogueItems: any[], timeContext: any, industry: string, ideaTitle?: string, ideaContent?: string) {
  if (!catalogueItems || catalogueItems.length === 0) return []
  
  // Score products based on relevance factors
  const scoredProducts = catalogueItems.map(product => {
    let score = 0
    const productName = product.name.toLowerCase()
    const productDescription = (product.description || '').toLowerCase()
    const productCategory = (product.category || '').toLowerCase()
    
    // If we have specific idea context, prioritize exact matches
    if (ideaTitle || ideaContent) {
      const titleLower = (ideaTitle || '').toLowerCase()
      const contentLower = (ideaContent || '').toLowerCase()
      
      // Check for direct product name matches in title/content
      if (titleLower.includes(productName) || contentLower.includes(productName)) {
        score += 10 // High priority for exact matches
      }
      
      // Check for category matches in title/content
      if (productCategory && (titleLower.includes(productCategory) || contentLower.includes(productCategory))) {
        score += 5
      }
      
      // Check for keyword matches
      const productKeywords = [
        ...productName.split(' '),
        ...productDescription.split(' '),
        ...productCategory.split(' ')
      ].filter(word => word.length > 3) // Only meaningful words
      
      productKeywords.forEach(keyword => {
        if (titleLower.includes(keyword) || contentLower.includes(keyword)) {
          score += 2
        }
      })
    }
    
    // Only add contextual scoring if we have some base relevance
    if (score > 0) {
      // Time-based relevance
      if (timeContext.timeOfDay === 'morning') {
        if (productName.includes('coffee') || productName.includes('breakfast') || 
            productName.includes('morning') || productCategory.includes('beverage')) {
          score += 1
        }
      } else if (timeContext.timeOfDay === 'evening') {
        if (productName.includes('dinner') || productName.includes('evening') || 
            productName.includes('relaxing') || productCategory.includes('comfort')) {
          score += 1
        }
      }
      
      // Seasonal relevance
      const season = timeContext.seasonalContext?.season.toLowerCase()
      if (season) {
        if (productName.includes(season) || productDescription.includes(season) || 
            productCategory.includes(season)) {
          score += 1
        }
      }
    }
    
    return { ...product, relevanceScore: score }
  })
  
  // Only return products with meaningful relevance scores
  const relevantProducts = scoredProducts.filter(product => product.relevanceScore > 0)
  
  // Sort by relevance score and return top products
  return relevantProducts.sort((a, b) => b.relevanceScore - a.relevanceScore)
}

// Get product relevance context for better messaging
function getProductRelevanceContext(product: any, timeContext: any, industry: string) {
  const productName = product.name.toLowerCase()
  const productDescription = (product.description || '').toLowerCase()
  const season = timeContext.seasonalContext?.season.toLowerCase()
  
  let context = ''
  let callToAction = 'What do you think?'
  let hashtags = '#Trending'
  
  // Time-based context
  if (timeContext.timeOfDay === 'morning' && 
      (productName.includes('coffee') || productName.includes('breakfast'))) {
    context = 'Perfect way to start your morning!'
    callToAction = 'How do you like to start your day?'
    hashtags = '#MorningFuel #StartYourDay'
  } else if (timeContext.timeOfDay === 'evening' && 
             (productName.includes('dinner') || productName.includes('relaxing'))) {
    context = 'Ideal for winding down your evening!'
    callToAction = 'How do you unwind after a long day?'
    hashtags = '#EveningTreat #UnwindTime'
  }
  
  // Seasonal context
  if (season && (productName.includes(season) || productDescription.includes(season))) {
    context = `Perfect for this ${season} season!`
    callToAction = `What's your favorite ${season} activity?`
    hashtags = `#${season.charAt(0).toUpperCase() + season.slice(1)}Perfect #SeasonalFavorite`
  }
  
  // Trending context
  if (timeContext.trendingTopics) {
    const relevantTrend = timeContext.trendingTopics.find((topic: any) => 
      productName.includes(topic.topic.toLowerCase()) || 
      productDescription.includes(topic.topic.toLowerCase())
    )
    if (relevantTrend) {
      context = `Right on trend with the ${relevantTrend.topic} movement!`
      callToAction = `Are you following the ${relevantTrend.topic} trend?`
      hashtags = relevantTrend.hashtags.join(' ')
    }
  }
  
  return { context, callToAction, hashtags }
}

// Get product process context for behind-the-scenes content
function getProductProcessContext(product: any, industry: string) {
  const productName = product.name.toLowerCase()
  const industryLower = industry.toLowerCase()
  
  let process = ''
  let question = 'What would you like to see more of?'
  let hashtags = '#Process'
  
  if (industryLower.includes('food') || industryLower.includes('restaurant')) {
    process = 'From selecting the finest ingredients to the final plating, every step is done with precision.'
    question = 'What\'s your favorite part of the cooking process?'
    hashtags = '#FreshIngredients #CookingProcess #ChefLife'
  } else if (industryLower.includes('retail') || industryLower.includes('fashion')) {
    process = 'From design concept to final quality check, we ensure every detail meets our standards.'
    question = 'What aspect of design interests you most?'
    hashtags = '#DesignProcess #QualityControl #Craftsmanship'
  } else if (industryLower.includes('beauty')) {
    process = 'Each product goes through rigorous testing and refinement to ensure it delivers results.'
    question = 'What\'s most important to you in beauty products?'
    hashtags = '#ProductTesting #BeautyScience #QualityFirst'
  } else if (industryLower.includes('fitness')) {
    process = 'Our equipment is tested by professionals to ensure safety and effectiveness.'
    question = 'What do you look for in fitness equipment?'
    hashtags = '#FitnessEquipment #SafetyFirst #ProfessionalTested'
  } else {
    process = 'Every aspect is carefully planned and executed to deliver the best possible result.'
    question = 'What matters most to you in our process?'
    hashtags = '#AttentionToDetail #QualityProcess'
  }
  
  return { process, question, hashtags }
}

// Get product customer story context
function getProductCustomerStoryContext(product: any, cohort: any) {
  const productName = product.name
  const demographics = cohort.demographics
  
  let testimonial = ''
  let customerName = 'Happy Customer'
  let impact = ''
  let question = 'What\'s your experience been like?'
  
  // Generate testimonial based on product and demographics
  if (demographics.ageRange === 'young_adults') {
    testimonial = `This ${productName} is exactly what I needed! Perfect for my busy lifestyle.`
    customerName = 'Alex, 25'
    impact = 'It\'s amazing how something so simple can make such a big difference!'
    question = 'How has this fit into your daily routine?'
  } else if (demographics.ageRange === 'millennials') {
    testimonial = `Finally found the perfect ${productName}! Great quality and value.`
    customerName = 'Sarah, 32'
    impact = 'It\'s exactly what I was looking for to balance work and personal life.'
    question = 'What made you choose this over other options?'
  } else if (demographics.profession === 'professionals') {
    testimonial = `Outstanding ${productName}! The quality and attention to detail is impressive.`
    customerName = 'Michael, Executive'
    impact = 'As a professional, I appreciate products that deliver on their promises.'
    question = 'What professional standards matter most to you?'
  } else if (demographics.profession === 'parents') {
    testimonial = `Love this ${productName}! It\'s family-friendly and so convenient.`
    customerName = 'Jennifer, Mom of 3'
    impact = 'With a busy family life, this has been a real game-changer.'
    question = 'How do you balance family needs with personal preferences?'
  } else {
    testimonial = `Absolutely love this ${productName}! Exceeded all my expectations.`
    customerName = 'Chris'
    impact = 'Sometimes you find exactly what you didn\'t know you were looking for.'
    question = 'What surprised you most about your experience?'
  }
  
  return { testimonial, customerName, impact, question }
}

// Find morning-relevant products
function findMorningRelevantProduct(catalogueItems: any[], industry: string) {
  if (!catalogueItems || catalogueItems.length === 0) return null
  
  const morningKeywords = ['coffee', 'breakfast', 'morning', 'energy', 'start', 'fresh', 'wake']
  
  const morningProduct = catalogueItems.find(product => {
    const productName = product.name.toLowerCase()
    const productDescription = (product.description || '').toLowerCase()
    const productCategory = (product.category || '').toLowerCase()
    
    return morningKeywords.some(keyword => 
      productName.includes(keyword) || 
      productDescription.includes(keyword) || 
      productCategory.includes(keyword)
    )
  })
  
  return morningProduct || null
}

// Find evening-relevant products
function findEveningRelevantProduct(catalogueItems: any[], industry: string) {
  if (!catalogueItems || catalogueItems.length === 0) return null
  
  const eveningKeywords = ['dinner', 'evening', 'relax', 'comfort', 'unwind', 'night', 'rest']
  
  const eveningProduct = catalogueItems.find(product => {
    const productName = product.name.toLowerCase()
    const productDescription = (product.description || '').toLowerCase()
    const productCategory = (product.category || '').toLowerCase()
    
    return eveningKeywords.some(keyword => 
      productName.includes(keyword) || 
      productDescription.includes(keyword) || 
      productCategory.includes(keyword)
    )
  })
  
  return eveningProduct || null
}

// Remove duplicate ideas based on title similarity and content type
function removeDuplicateIdeas(ideas: any[]) {
  const uniqueIdeas = []
  const seenTitles = new Set<string>()
  const seenTypes = new Set<string>()
  
  for (const idea of ideas) {
    // Normalize title for comparison
    const normalizedTitle = idea.title.toLowerCase().replace(/[^\w\s]/g, '').trim()
    
    // Check for duplicate titles or types
    const isDuplicateTitle = seenTitles.has(normalizedTitle)
    const isDuplicateType = seenTypes.has(idea.type)
    
    // Skip if it's a duplicate
    if (isDuplicateTitle || isDuplicateType) {
      continue
    }
    
    // Add to unique ideas
    uniqueIdeas.push(idea)
    seenTitles.add(normalizedTitle)
    if (idea.type) {
      seenTypes.add(idea.type)
    }
  }
  
  return uniqueIdeas
}

// Predefined post ideas for different business categories (fallback)
const postIdeasDatabase = {
  restaurant: [
    {
      title: "Today's Special Spotlight",
      caption: "🍽️ Chef's special today: Grilled Salmon with herb butter and seasonal vegetables! Made with fresh, locally-sourced ingredients. What's your favorite way to enjoy salmon?",
      hashtags: "#ChefSpecial #FreshSeafood #LocalIngredients #HealthyEating #RestaurantLife #FoodLovers #Salmon #FineDining #TodaysMenu #Delicious"
    },
    {
      title: "Behind the Scenes Kitchen Magic",
      caption: "👨‍🍳 Ever wondered what goes on behind the kitchen doors? Our talented chefs start prep at 6 AM every day to bring you the freshest flavors. Here's a peek at our morning routine!",
      hashtags: "#BehindTheScenes #KitchenLife #ChefLife #FreshPrep #MorningRoutine #Dedication #CulinaryArt #RestaurantTeam #FoodPrep #Passion"
    },
    {
      title: "Customer Favorite Monday",
      caption: "⭐ This week's customer favorite: Our signature pasta carbonara! Made with farm-fresh eggs, aged parmesan, and house-cured pancetta. Thank you for making this your #1 choice! 🍝",
      hashtags: "#CustomerFavorite #PastaCarbonara #Signature #FarmFresh #AgedParmesan #HouseCured #ThankYou #PopularDish #Italian #Authentic"
    },
    {
      title: "Weekend Brunch Vibes",
      caption: "☀️ Weekend brunch is here! Join us for bottomless mimosas, fluffy pancakes, and our famous eggs benedict. Perfect way to start your Saturday! Book your table now 📞",
      hashtags: "#WeekendBrunch #BottomlessMimosas #FluffyPancakes #EggsBenedict #SaturdayVibes #BookNow #BrunchSpecial #WeekendTreat #Mimosas #BrunchLife"
    },
    {
      title: "Seasonal Menu Launch",
      caption: "🍂 Fall flavors are here! Introducing our new autumn menu featuring pumpkin risotto, apple-glazed pork tenderloin, and spiced pear tart. Limited time only!",
      hashtags: "#FallFlavors #AutumnMenu #PumpkinRisotto #AppleGlazed #SpicedPear #LimitedTime #SeasonalSpecial #NewMenu #FallDining #AutumnTreat"
    }
  ],
  retail: [
    {
      title: "New Arrival Showcase",
      caption: "✨ Just in! Our latest collection features sustainable materials and timeless designs. Shop now and get 15% off your first purchase from the new line! 🛍️",
      hashtags: "#NewArrivals #SustainableFashion #TimelessDesign #15PercentOff #FirstPurchase #NewCollection #ShopNow #EcoFriendly #Fashion #Style"
    },
    {
      title: "Customer Style Feature",
      caption: "💫 Style spotlight! Look how amazing @customer_name looks in our bestselling jacket! Tag us in your photos for a chance to be featured. #StyleSpotlight",
      hashtags: "#StyleSpotlight #CustomerFeature #BestsellingJacket #TagUs #ChanceToWin #Featured #CustomerStyle #LookAmazing #Fashion #Inspiration"
    },
    {
      title: "Flash Sale Alert",
      caption: "⚡ FLASH SALE ALERT! 24 hours only - 30% off all summer items! Don't miss out on these amazing deals. Sale ends tomorrow at midnight! ⏰",
      hashtags: "#FlashSale #24HoursOnly #30PercentOff #SummerItems #DontMissOut #AmazingDeals #EndsTomorrow #Midnight #SaleAlert #LimitedTime"
    },
    {
      title: "Behind the Brand Story",
      caption: "🏪 Did you know our store started as a small family business 20 years ago? Today, we're proud to serve our community with quality products and personal service. Thank you for being part of our journey! ❤️",
      hashtags: "#BehindTheBrand #FamilyBusiness #20Years #ProudToServe #Community #QualityProducts #PersonalService #ThankYou #Journey #SmallBusiness"
    },
    {
      title: "Styling Tips Tuesday",
      caption: "👗 Styling Tip Tuesday: Mix textures for visual interest! Pair our silk blouse with textured denim and add a structured blazer. What's your favorite texture combination?",
      hashtags: "#StylingTip #Tuesday #MixTextures #VisualInterest #SilkBlouse #TexturedDenim #StructuredBlazer #FavoriteCombo #Fashion #Style"
    }
  ],
  services: [
    {
      title: "Client Success Story",
      caption: "🎉 Success Story Saturday! We helped Sarah increase her business revenue by 150% in just 6 months. Ready to transform your business too? Let's chat! 📈",
      hashtags: "#SuccessStory #Saturday #150Percent #6Months #TransformBusiness #LetsChat #BusinessGrowth #Revenue #ClientSuccess #Results"
    },
    {
      title: "Expert Tips Monday",
      caption: "💡 Monday Motivation: Top 3 tips for small business success: 1) Know your customers 2) Deliver consistent quality 3) Embrace digital marketing. Which tip resonates with you most?",
      hashtags: "#MondayMotivation #Top3Tips #SmallBusiness #KnowCustomers #ConsistentQuality #DigitalMarketing #WhichTip #Resonates #BusinessTips #Success"
    },
    {
      title: "Team Spotlight",
      caption: "👥 Team Spotlight: Meet Jennifer, our lead consultant with 10+ years of experience helping businesses thrive. Her expertise in strategy development has transformed countless companies!",
      hashtags: "#TeamSpotlight #MeetJennifer #LeadConsultant #10Years #BusinessesThrive #StrategyDevelopment #TransformedCompanies #Expertise #Experience #Team"
    },
    {
      title: "Free Resource Friday",
      caption: "📚 Free Resource Friday! Download our comprehensive guide: '10 Steps to Digital Transformation.' Packed with actionable insights and real-world examples. Link in bio! 🔗",
      hashtags: "#FreeResource #Friday #DigitalTransformation #10Steps #ActionableInsights #RealWorldExamples #LinkInBio #Download #Guide #Free"
    },
    {
      title: "Industry Insights",
      caption: "📊 Industry Insight: 73% of businesses that invest in professional consulting see ROI within the first year. Are you ready to be part of that statistic? Let's discuss your goals!",
      hashtags: "#IndustryInsight #73Percent #ProfessionalConsulting #ROI #FirstYear #ReadyToBePart #Statistic #DiscussGoals #Investment #Results"
    }
  ],
  fitness: [
    {
      title: "Workout Wednesday",
      caption: "💪 Workout Wednesday: Try this 15-minute HIIT routine! 3 rounds of: 30 sec burpees, 30 sec mountain climbers, 30 sec rest. Perfect for busy schedules! Who's in? 🔥",
      hashtags: "#WorkoutWednesday #15Minute #HIIT #3Rounds #Burpees #MountainClimbers #BusySchedules #WhosIn #Fitness #QuickWorkout"
    },
    {
      title: "Transformation Tuesday",
      caption: "✨ Transformation Tuesday! Meet Mike who lost 30 pounds and gained incredible strength in 4 months with our program. Your journey starts with a single step! 🏃‍♂️",
      hashtags: "#TransformationTuesday #MeetMike #30Pounds #IncredibleStrength #4Months #YourJourney #SingleStep #Transformation #Fitness #Results"
    },
    {
      title: "Nutrition Knowledge",
      caption: "🥗 Nutrition Knowledge: Post-workout meals should include protein and carbs within 30 minutes. Try Greek yogurt with berries or a protein smoothie! What's your go-to post-workout snack?",
      hashtags: "#NutritionKnowledge #PostWorkout #ProteinAndCarbs #30Minutes #GreekYogurt #Berries #ProteinSmoothie #GoToSnack #Nutrition #Recovery"
    },
    {
      title: "Motivation Monday",
      caption: "🌟 Motivation Monday: 'The only bad workout is the one that didn't happen.' Every step counts, every rep matters. What's your fitness goal this week? Let's crush it together! 💯",
      hashtags: "#MotivationMonday #OnlyBadWorkout #EveryStepCounts #EveryRepMatters #FitnessGoal #ThisWeek #CrushIt #Together #Motivation #Goals"
    },
    {
      title: "Fitness Myth Buster",
      caption: "🚫 Myth Buster Friday: 'Lifting weights makes women bulky' - FALSE! Strength training helps build lean muscle, boosts metabolism, and creates that toned look you want! 💪",
      hashtags: "#MythBuster #Friday #LiftingWeights #WomenBulky #FALSE #StrengthTraining #LeanMuscle #BoostsMetabolism #TonedLook #FitnessFacts"
    }
  ],
  beauty: [
    {
      title: "Skincare Sunday",
      caption: "✨ Skincare Sunday: Remember the golden rule - cleanse, tone, moisturize! Add a weekly face mask for that extra glow. What's your favorite Sunday skincare ritual? 🧴",
      hashtags: "#SkincareSunday #GoldenRule #Cleanse #Tone #Moisturize #WeeklyFaceMask #ExtraGlow #FavoriteSkincare #Ritual #SelfCare"
    },
    {
      title: "Makeup Monday",
      caption: "💄 Makeup Monday: Pro tip - Use a damp beauty sponge for flawless foundation application! It helps blend seamlessly and prevents cakey finish. Game changer! ✨",
      hashtags: "#MakeupMonday #ProTip #DampBeautySponge #FlawlessFoundation #BlendSeamlessly #PreventsCAkey #GameChanger #MakeupTips #Beauty #Professional"
    },
    {
      title: "Product Spotlight",
      caption: "🌟 Product Spotlight: Our bestselling vitamin C serum! Brightens skin, reduces dark spots, and gives you that natural glow. 95% of customers see results in 2 weeks! ⭐",
      hashtags: "#ProductSpotlight #Bestselling #VitaminCSerum #BrightensSkin #ReducesDarkSpots #NaturalGlow #95Percent #Results #2Weeks #Skincare"
    },
    {
      title: "Beauty Trend Alert",
      caption: "🔥 Trend Alert: Glass skin is still having a moment! Achieve this dewy, poreless look with our hydrating essence and illuminating primer. Ready to glow? ✨",
      hashtags: "#TrendAlert #GlassSkin #HavingAMoment #Dewy #PorelessLook #HydratingEssence #IlluminatingPrimer #ReadyToGlow #Beauty #Trending"
    },
    {
      title: "Self-Care Saturday",
      caption: "🛁 Self-Care Saturday: Take 20 minutes for yourself today. Light a candle, apply a face mask, and just breathe. You deserve this moment of peace. How do you practice self-care? 🕯️",
      hashtags: "#SelfCareSaturday #20Minutes #LightACandle #FaceMask #JustBreathe #DeserveThis #MomentOfPeace #PracticeSelfCare #Relaxation #MeTime"
    }
  ],
  technology: [
    {
      title: "Tech Tip Tuesday",
      caption: "💻 Tech Tip Tuesday: Enable two-factor authentication on all your accounts! It's a simple step that dramatically increases your security. Your data will thank you! 🔐",
      hashtags: "#TechTip #Tuesday #TwoFactorAuthentication #AllAccounts #SimpleStep #IncreaseSecurity #DataSecurity #ThankYou #CyberSecurity #Protection"
    },
    {
      title: "Innovation Spotlight",
      caption: "🚀 Innovation Spotlight: AI is revolutionizing customer service! Our new chatbot reduces response time by 80% while maintaining personal touch. The future is here! 🤖",
      hashtags: "#InnovationSpotlight #AI #RevolutionizingCustomerService #NewChatbot #80Percent #ResponseTime #PersonalTouch #FutureIsHere #Technology #Innovation"
    },
    {
      title: "Digital Transformation",
      caption: "📱 Digital Transformation: 90% of businesses that embrace cloud solutions see improved efficiency. Are you ready to take your business to the cloud? Let's discuss! ☁️",
      hashtags: "#DigitalTransformation #90Percent #CloudSolutions #ImprovedEfficiency #ReadyToTake #BusinessToCloud #LetsDiscuss #Cloud #Efficiency #Business"
    },
    {
      title: "Cybersecurity Awareness",
      caption: "🛡️ Cybersecurity Awareness: Phishing attacks increased 65% this year. Always verify sender identity and never click suspicious links. Stay safe online! 🔒",
      hashtags: "#CybersecurityAwareness #PhishingAttacks #65Percent #ThisYear #VerifySender #NeverClick #SuspiciousLinks #StaySafe #Online #Security"
    },
    {
      title: "Future Tech Friday",
      caption: "🔮 Future Tech Friday: Quantum computing could solve complex problems in seconds that take current computers years. What technological advancement excites you most? ⚡",
      hashtags: "#FutureTech #Friday #QuantumComputing #ComplexProblems #Seconds #CurrentComputers #Years #TechnologicalAdvancement #ExcitesYou #Future"
    }
  ]
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { category, businessId } = body

    if (!category) {
      return NextResponse.json(
        { error: 'Business category is required' },
        { status: 400 }
      )
    }

    // Get enhanced time context with real-time trending data
    const timeContext = await getEnhancedTimeContext()
    
    // Try to get business data and catalogue for personalization
    let business = null
    let catalogueItems: any[] = []
    
    if (businessId) {
      try {
        business = await prisma.business.findUnique({
          where: { id: businessId }
        })
        
        if (business) {
          // Parse catalogue from JSON field if available
          try {
            const businessWithCatalogue = business as any
            if (businessWithCatalogue.catalogue) {
              catalogueItems = JSON.parse(businessWithCatalogue.catalogue)
            }
          } catch (catalogueError) {
            console.log('Could not parse catalogue items:', catalogueError)
            catalogueItems = []
          }
        }
      } catch (error) {
        console.log('Could not fetch business data for personalization:', error)
      }
    }

    let ideas: any[] = []

    // Generate enhanced personalized ideas with real-time data
    if (business) {
      ideas = await generateEnhancedPersonalizedIdeas(business, catalogueItems, timeContext)
    }

    // If we don't have enough personalized ideas, supplement with category-based ideas
    if (ideas.length < 3) {
      const normalizedCategory = category.toLowerCase()
      let categoryIdeas = postIdeasDatabase[normalizedCategory as keyof typeof postIdeasDatabase]
      
      if (!categoryIdeas) {
        // Fallback to general business ideas if category not found
        categoryIdeas = [
          {
            title: "Monday Motivation",
            caption: "🌟 New week, new opportunities! What goals are you setting for yourself this week? Remember, every small step counts towards your bigger dreams. Let's make it happen! 💪",
            hashtags: "#MondayMotivation #NewWeek #NewOpportunities #Goals #SmallSteps #BiggerDreams #MakeItHappen #Motivation #Success #Growth"
          },
          {
            title: "Behind the Scenes",
            caption: "👀 Ever wondered what goes on behind the scenes? Here's a glimpse into our daily operations and the hard work that goes into serving you better every day! ✨",
            hashtags: "#BehindTheScenes #DailyOperations #HardWork #ServingYou #EveryDay #Dedication #TeamWork #Business #Quality #Service"
          },
          {
            title: "Customer Appreciation",
            caption: "❤️ Thank you to all our amazing customers! Your support and feedback help us grow and improve every day. We're grateful to be part of your journey! 🙏",
            hashtags: "#CustomerAppreciation #AmazingCustomers #Support #Feedback #GrowAndImprove #Grateful #YourJourney #ThankYou #Community #Blessed"
          }
        ]
      }

      // Add category ideas to fill up to 3 total
      const shuffled = [...categoryIdeas].sort(() => 0.5 - Math.random())
      const neededIdeas = 3 - ideas.length
      ideas = [...ideas, ...shuffled.slice(0, neededIdeas)]
    }

    // Remove duplicates and ensure we have exactly 3 ideas
    const uniqueIdeas = removeDuplicateIdeas(ideas)
    const finalIdeas = uniqueIdeas.slice(0, 3)

    return NextResponse.json({
      success: true,
      category: category.toLowerCase(),
      personalized: business !== null,
      enhanced: true,
      timeContext: {
        timeOfDay: timeContext.timeOfDay,
        dayName: timeContext.dayName,
        monthName: timeContext.monthName,
        trendingTopicsCount: timeContext.trendingTopics?.length || 0,
        upcomingEventsCount: timeContext.upcomingEvents?.length || 0,
        upcomingMoviesCount: timeContext.upcomingMovies?.length || 0,
        upcomingSportsCount: timeContext.upcomingSports?.length || 0
      },
      ideas: finalIdeas
    })

  } catch (error) {
    console.error('Error generating post ideas:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category') || 'general'
    const businessId = searchParams.get('businessId')

    // Get time context for personalization
    const timeContext = getTimeContext()
    
    // Try to get business data and catalogue for personalization
    let business = null
    let catalogueItems: any[] = []
    
    if (businessId) {
      try {
        business = await prisma.business.findUnique({
          where: { id: businessId }
        })
        
        if (business) {
          // Parse catalogue from JSON field if available
          try {
            const businessWithCatalogue = business as any
            if (businessWithCatalogue.catalogue) {
              catalogueItems = JSON.parse(businessWithCatalogue.catalogue)
            }
          } catch (catalogueError) {
            console.log('Could not parse catalogue items:', catalogueError)
            catalogueItems = []
          }
        }
      } catch (error) {
        console.log('Could not fetch business data for personalization:', error)
      }
    }

    let ideas: any[] = []

    // Generate personalized ideas if we have business data
    if (business && catalogueItems.length > 0) {
      ideas = generatePersonalizedIdeas(business, catalogueItems, timeContext)
    }

    // If we don't have enough personalized ideas, supplement with category-based ideas
    if (ideas.length < 3) {
      const normalizedCategory = category.toLowerCase()
      let categoryIdeas = postIdeasDatabase[normalizedCategory as keyof typeof postIdeasDatabase]
      
      if (!categoryIdeas) {
        // Fallback to general business ideas if category not found
        categoryIdeas = [
          {
            title: "Monday Motivation",
            caption: "🌟 New week, new opportunities! What goals are you setting for yourself this week? Remember, every small step counts towards your bigger dreams. Let's make it happen! 💪",
            hashtags: "#MondayMotivation #NewWeek #NewOpportunities #Goals #SmallSteps #BiggerDreams #MakeItHappen #Motivation #Success #Growth"
          },
          {
            title: "Behind the Scenes",
            caption: "👀 Ever wondered what goes on behind the scenes? Here's a glimpse into our daily operations and the hard work that goes into serving you better every day! ✨",
            hashtags: "#BehindTheScenes #DailyOperations #HardWork #ServingYou #EveryDay #Dedication #TeamWork #Business #Quality #Service"
          },
          {
            title: "Customer Appreciation",
            caption: "❤️ Thank you to all our amazing customers! Your support and feedback help us grow and improve every day. We're grateful to be part of your journey! 🙏",
            hashtags: "#CustomerAppreciation #AmazingCustomers #Support #Feedback #GrowAndImprove #Grateful #YourJourney #ThankYou #Community #Blessed"
          }
        ]
      }

      // Add category ideas to fill up to 3 total
      const shuffled = [...categoryIdeas].sort(() => 0.5 - Math.random())
      const neededIdeas = 3 - ideas.length
      ideas = [...ideas, ...shuffled.slice(0, neededIdeas)]
    }

    // Ensure we have exactly 3 ideas
    const finalIdeas = ideas.slice(0, 3)

    return NextResponse.json({
      success: true,
      category: category.toLowerCase(),
      personalized: business !== null,
      timeContext: {
        timeOfDay: timeContext.timeOfDay,
        dayName: timeContext.dayName,
        monthName: timeContext.monthName
      },
      ideas: finalIdeas
    })

  } catch (error) {
    console.error('Error generating post ideas:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
