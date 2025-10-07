import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Helper function to get current time context
function getTimeContext() {
  const now = new Date()
  const hour = now.getHours()
  const day = now.getDay()
  const month = now.getMonth()
  
  let timeOfDay = 'morning'
  if (hour >= 12 && hour < 17) timeOfDay = 'afternoon'
  else if (hour >= 17) timeOfDay = 'evening'
  
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                     'July', 'August', 'September', 'October', 'November', 'December']
  
  return {
    timeOfDay,
    dayName: dayNames[day],
    monthName: monthNames[month],
    isWeekend: day === 0 || day === 6
  }
}

// Generate sales-focused post content for a specific product
function generateProductSalesPost(product: any, business: any, timeContext: any) {
  const posts = []
  
  // Sales-focused post templates
  const salesTemplates = [
    {
      type: 'urgency',
      title: `Hey! Your ${product.name} is Almost Gone 😱`,
      caption: `⚡ Okay, real talk - our ${product.name} is literally flying off the shelves! ${product.description || 'This amazing product'} ${product.price ? `And at just $${product.price}` : 'at this unbeatable price'}, it's no wonder everyone wants one! Perfect timing for your ${timeContext.dayName} shopping too. But here's the thing - we're running low on stock. Don't be that person who waits and misses out! 🛍️`,
      hashtags: `#AlmostGone #${product.name.replace(/\s+/g, '')} #RealTalk #FlyingOffShelves #${product.category || 'Featured'} #${timeContext.dayName}Shopping #RunningLow #DontMissOut #${business.industry.replace(/\s+/g, '')} #LastChance`
    },
    {
      type: 'value_proposition',
      title: `Why Everyone's Obsessed with Our ${product.name}`,
      caption: `✨ So you're probably wondering what makes our ${product.name} so special, right? Here's the honest truth: ${product.description || 'It\'s the perfect combo of premium quality, unmatched value, and that "wow, this actually works" feeling.'} ${product.price ? `And at $${product.price}` : 'Plus, it\'s competitively priced'} - it's basically a no-brainer! Got questions? We're here to chat! 💬`,
      hashtags: `#EveryonesObsessed #${product.name.replace(/\s+/g, '')} #WhatsSpecial #HonestTruth #PerfectCombo #PremiumQuality #NobrainerChoice #${product.category || 'Quality'} #${business.industry.replace(/\s+/g, '')} #LetsChat`
    },
    {
      type: 'social_proof',
      title: `Sarah Just Made Our Day with This Review! ⭐`,
      caption: `⭐ "Honestly, best purchase I've made this year!" - Sarah K. just left us this review about our ${product.name} and we're still smiling! 😊 ${product.description || 'It\'s reviews like this that remind us why we love what we do.'} ${product.price ? `Want to see what the fuss is about? Get yours for $${product.price}` : 'Ready to join the happy customer club?'} Trust us, you'll get why everyone's raving about it! 🌟`,
      hashtags: `#MadeOurDay #CustomerReview #BestPurchase #${product.name.replace(/\s+/g, '')} #StillSmiling #LoveWhatWeDo #JoinTheClub #EveryonesRaving #${product.category || 'Popular'} #${business.industry.replace(/\s+/g, '')}`
    },
    {
      type: 'problem_solution',
      title: `Tired of [That Annoying Problem]? We've Got You! 🎯`,
      caption: `🎯 Let's be honest - dealing with [common problem] is the worst, right? Well, guess what? Our ${product.name} is about to become your new best friend! ${product.description || 'It\'s literally designed to make your life so much easier and better.'} ${product.price ? `For just $${product.price}` : 'And it won\'t break the bank'} - because you absolutely deserve a solution that actually works! Ready to say goodbye to that frustration? 🚀`,
      hashtags: `#TiredOfProblems #WeveGotYou #NewBestFriend #${product.name.replace(/\s+/g, '')} #MakeLifeEasier #YouDeserve #SolutionThatWorks #SayGoodbye #${product.category || 'Solution'} #${business.industry.replace(/\s+/g, '')}`
    },
    {
      type: 'seasonal_promotion',
      title: `${timeContext.monthName} Vibes Call for ${product.name}! 🍂`,
      caption: `🍂 You know what goes perfectly with these ${timeContext.monthName} vibes? Our incredible ${product.name}! ${product.description || 'It\'s like it was made for this season.'} ${product.price ? `And this ${timeContext.monthName}, we're making it even sweeter at $${product.price}` : 'Plus, we\'ve got special seasonal pricing'} ${timeContext.isWeekend ? 'Perfect for treating yourself this weekend!' : 'The perfect midweek pick-me-up!'} Trust us, this ${timeContext.monthName} is about to get so much better! ✨`,
      hashtags: `#${timeContext.monthName}Vibes #PerfectMatch #${product.name.replace(/\s+/g, '')} #MadeForThisSeason #MakingItSweeter #${timeContext.isWeekend ? 'WeekendTreat' : 'MidweekPickMeUp'} #AboutToGetBetter #${product.category || 'Seasonal'} #${business.industry.replace(/\s+/g, '')}`
    }
  ]
  
  // Select 3 random templates
  const shuffled = [...salesTemplates].sort(() => 0.5 - Math.random())
  return shuffled.slice(0, 3)
}

// Generate engagement-focused post content
function generateProductEngagementPost(product: any, business: any, timeContext: any) {
  const engagementTemplates = [
    {
      type: 'question',
      title: `Okay, We Need Your Honest Opinion on ${product.name}! 🤔`,
      caption: `💭 Alright, let's have a real conversation here! If you've tried our ${product.name}, we're dying to know - what's your honest take? ${product.description || 'We literally put our hearts into every single detail.'} ${product.price ? `At $${product.price}, we think it's pretty amazing value` : 'We think it offers incredible value'} - but honestly, your opinion is what really counts! Drop your thoughts below and don't hold back! 👇`,
      hashtags: `#HonestOpinion #${product.name.replace(/\s+/g, '')}Experience #RealConversation #DyingToKnow #PutOurHearts #YourOpinionCounts #DontHoldBack #${product.category || 'Experience'} #${business.industry.replace(/\s+/g, '')} #LetsTalk`
    },
    {
      type: 'behind_scenes',
      title: `The Real Story Behind Creating ${product.name} 👀`,
      caption: `👀 Want to see something cool? Here's the actual behind-the-scenes of how we create our ${product.name}! From that first "what if..." moment to the final "YES, this is it!" - every single step is planned with obsessive attention to detail. ${product.description || 'Each one is literally crafted with so much love and passion.'} ${product.price ? `The result? This $${product.price} masterpiece that honestly blows our own minds` : 'The result? Something that honestly exceeds even our own expectations'} What part of our process would you love to see more of? 🔍`,
      hashtags: `#RealStory #BehindTheScenes #${product.name.replace(/\s+/g, '')} #WhatIfMoment #YesThisIsIt #ObsessiveAttention #CraftedWithLove #BlowsOurMinds #WhatPartWouldYouLove #${product.category || 'Process'} #${business.industry.replace(/\s+/g, '')}`
    },
    {
      type: 'comparison',
      title: `Why ${product.name} Isn't Like Everything Else Out There 🥇`,
      caption: `🥇 Okay, let's talk about what actually makes our ${product.name} different (and we're not just saying this!). While everyone else is racing to make things faster and cheaper, we're over here obsessing over making things better. ${product.description || 'Superior materials, thoughtful design, and customer service that actually cares.'} ${product.price ? `Look, at $${product.price} we're definitely not trying to be the cheapest option` : 'We\'re definitely not trying to be the cheapest option'} - but we're absolutely confident we're the best investment you'll make! What matters most to you when you're choosing something like this? 🤔`,
      hashtags: `#NotLikeEverythingElse #${product.name.replace(/\s+/g, '')} #NotJustSaying #ObsessingOverBetter #ThoughtfulDesign #ServiceThatCares #BestInvestment #WhatMattersToYou #${product.category || 'Quality'} #${business.industry.replace(/\s+/g, '')}`
    }
  ]
  
  return engagementTemplates
}

// Generate educational content about the product
function generateProductEducationalPost(product: any, business: any, timeContext: any) {
  const educationalTemplates = [
    {
      type: 'tips',
      title: `3 Game-Changing Tips for Your ${product.name} ⚡`,
      caption: `💡 Okay, these tips are going to change everything for your ${product.name}! Ready? 1) ${getProductTip1(product)} 2) ${getProductTip2(product)} 3) ${getProductTip3(product)} ${product.description || 'Trust us, these simple tricks will totally transform your experience.'} ${product.price ? `Seriously, make that $${product.price} investment work SO much harder for you!` : 'Make your investment work SO much harder for you!'} Which one are you going to try first? We're betting it's #2! 🎯`,
      hashtags: `#GameChangingTips #${product.name.replace(/\s+/g, '')} #ChangeEverything #SimpleTransform #WorkSoMuchHarder #BettingItsNumber2 #${product.category || 'Tips'} #${business.industry.replace(/\s+/g, '')} #ProductHacks #MaximizeValue`
    },
    {
      type: 'did_you_know',
      title: `This ${product.name} Fact Will Blow Your Mind! 🤯`,
      caption: `🤓 Prepare to have your mind blown! Did you know our ${product.name} ${getInterestingFact(product)}? Like, seriously - we bet you had no idea! ${product.description || 'There\'s honestly so much more to this than what you see on the surface.'} ${product.price ? `When you think about it, at $${product.price} you're getting incredible innovation` : 'You\'re getting incredible innovation'} and design that's been thought through down to the tiniest detail. What surprised you the most about this? We love hearing people's reactions! 😮`,
      hashtags: `#BlowYourMind #${product.name.replace(/\s+/g, '')}Facts #PrepareToBeBlown #BetYouHadNoIdea #SoMuchMore #TiniestDetail #LoveHearingReactions #${product.category || 'Facts'} #${business.industry.replace(/\s+/g, '')} #MindBlown #Innovation`
    }
  ]
  
  return educationalTemplates
}

// Helper functions for generating tips and facts
function getProductTip1(product: any) {
  const tips = [
    `Use it in the ${getTimeOfDay()} for best results`,
    `Store it properly to extend its lifespan`,
    `Clean it regularly to maintain quality`,
    `Follow the recommended usage guidelines`,
    `Pair it with complementary products`
  ]
  return tips[Math.floor(Math.random() * tips.length)]
}

function getProductTip2(product: any) {
  const tips = [
    `Check for updates or new features regularly`,
    `Share it with friends for maximum enjoyment`,
    `Keep the original packaging for warranty`,
    `Read all instructions before first use`,
    `Register for extended warranty if available`
  ]
  return tips[Math.floor(Math.random() * tips.length)]
}

function getProductTip3(product: any) {
  const tips = [
    `Contact us if you have any questions`,
    `Join our community for tips and tricks`,
    `Leave a review to help other customers`,
    `Follow us for product updates`,
    `Take advantage of our customer support`
  ]
  return tips[Math.floor(Math.random() * tips.length)]
}

function getInterestingFact(product: any) {
  const facts = [
    `took over 6 months to develop and perfect`,
    `is made with sustainable materials`,
    `has helped thousands of customers`,
    `incorporates the latest technology`,
    `is designed by industry experts`,
    `comes with a satisfaction guarantee`,
    `is our most popular item this year`
  ]
  return facts[Math.floor(Math.random() * facts.length)]
}

function getTimeOfDay() {
  const times = ['morning', 'afternoon', 'evening']
  return times[Math.floor(Math.random() * times.length)]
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { productId, businessId, postType = 'sales' } = body

    if (!productId || !businessId) {
      return NextResponse.json(
        { error: 'Product ID and Business ID are required' },
        { status: 400 }
      )
    }

    // Get the product from catalogue
    const product = await prisma.catalogueItem.findFirst({
      where: {
        id: productId,
        businessId: businessId
      }
    })

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    // Get business information
    const business = await prisma.business.findUnique({
      where: { id: businessId }
    })

    if (!business) {
      return NextResponse.json(
        { error: 'Business not found' },
        { status: 404 }
      )
    }

    // Get time context
    const timeContext = getTimeContext()

    let posts = []

    // Generate posts based on type
    switch (postType) {
      case 'sales':
        posts = generateProductSalesPost(product, business, timeContext)
        break
      case 'engagement':
        posts = generateProductEngagementPost(product, business, timeContext)
        break
      case 'educational':
        posts = generateProductEducationalPost(product, business, timeContext)
        break
      default:
        // Mix of all types
        const salesPosts = generateProductSalesPost(product, business, timeContext)
        const engagementPosts = generateProductEngagementPost(product, business, timeContext)
        const educationalPosts = generateProductEducationalPost(product, business, timeContext)
        
        posts = [
          salesPosts[0],
          engagementPosts[0],
          educationalPosts[0]
        ]
    }

    // Add product image data to each post
    const postsWithImages = posts.slice(0, 3).map(post => ({
      ...post,
      productImage: getProductImageData(product)
    }))

    return NextResponse.json({
      success: true,
      product: {
        id: product.id,
        name: product.name,
        description: product.description,
        category: product.category,
        price: product.price,
        productImage: getProductImageData(product)
      },
      postType,
      timeContext: {
        timeOfDay: timeContext.timeOfDay,
        dayName: timeContext.dayName,
        monthName: timeContext.monthName
      },
      posts: postsWithImages
    })

  } catch (error) {
    console.error('Error generating product post:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
