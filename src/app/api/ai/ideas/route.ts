import { NextRequest, NextResponse } from 'next/server'

// Predefined post ideas for different business categories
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
    const { category } = body

    if (!category) {
      return NextResponse.json(
        { error: 'Business category is required' },
        { status: 400 }
      )
    }

    // Normalize category to lowercase
    const normalizedCategory = category.toLowerCase()

    // Get ideas for the category, fallback to general business ideas
    let ideas = postIdeasDatabase[normalizedCategory as keyof typeof postIdeasDatabase]
    
    if (!ideas) {
      // Fallback to general business ideas if category not found
      ideas = [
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

    // Randomly select 3 ideas
    const shuffled = [...ideas].sort(() => 0.5 - Math.random())
    const selectedIdeas = shuffled.slice(0, 3)

    return NextResponse.json({
      success: true,
      category: normalizedCategory,
      ideas: selectedIdeas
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
  const { searchParams } = new URL(request.url)
  const category = searchParams.get('category')

  if (!category) {
    return NextResponse.json(
      { error: 'Business category is required' },
      { status: 400 }
    )
  }

  // Reuse the POST logic for GET requests
  return POST(request)
}
