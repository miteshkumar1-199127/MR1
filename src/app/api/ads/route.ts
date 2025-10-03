import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Generate mock ad performance data
function generateMockAdPerformance(budget: number, duration: number, platform: string) {
  // Base performance varies by platform
  const platformMultipliers = {
    instagram: { impressions: 1.2, clicks: 0.8, ctr: 1.0 },
    facebook: { impressions: 1.0, clicks: 1.0, ctr: 1.2 },
    whatsapp: { impressions: 0.6, clicks: 1.5, ctr: 2.0 }
  }
  
  const multiplier = platformMultipliers[platform as keyof typeof platformMultipliers] || platformMultipliers.facebook
  
  // Estimate daily performance based on budget
  const dailyImpressions = Math.floor((budget * 100 * multiplier.impressions) + (Math.random() * budget * 50))
  const dailyClicks = Math.floor(dailyImpressions * (0.01 + Math.random() * 0.03) * multiplier.clicks)
  
  // Calculate total performance for campaign duration
  const totalImpressions = dailyImpressions * duration
  const totalClicks = dailyClicks * duration
  const totalSpent = budget * duration * (0.8 + Math.random() * 0.4) // 80-120% of budget
  
  return {
    impressions: totalImpressions,
    clicks: totalClicks,
    spent: Math.round(totalSpent * 100) / 100 // Round to 2 decimal places
  }
}

// POST - Create new ad campaign
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      postId,
      businessId,
      platform,
      budget,
      duration,
      location,
      interests,
      ageRange
    } = body

    // Validate required fields
    if (!postId || !businessId || !platform || !budget || !duration) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if post exists and is published
    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: { adCampaigns: true }
    })

    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      )
    }

    if (post.status !== 'published') {
      return NextResponse.json(
        { error: 'Only published posts can be promoted' },
        { status: 400 }
      )
    }

    // Check if campaign already exists for this post/platform
    const existingCampaign = post.adCampaigns.find(campaign => campaign.platform === platform)
    if (existingCampaign) {
      return NextResponse.json(
        { error: 'Campaign already exists for this post on this platform' },
        { status: 400 }
      )
    }

    // Generate mock performance data
    const performance = generateMockAdPerformance(budget, duration, platform)

    // Create ad campaign
    const campaign = await prisma.adCampaign.create({
      data: {
        postId,
        businessId,
        platform,
        budget,
        duration,
        location: location || null,
        interests: JSON.stringify(interests || []),
        ageRange: ageRange || null,
        impressions: performance.impressions,
        clicks: performance.clicks,
        spent: performance.spent,
        status: 'active'
      },
      include: {
        post: {
          select: {
            title: true,
            caption: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      campaign,
      message: 'Ad campaign created successfully'
    })

  } catch (error) {
    console.error('Error creating ad campaign:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// GET - Fetch ad campaigns
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const businessId = searchParams.get('businessId')
    const postId = searchParams.get('postId')

    if (!businessId) {
      return NextResponse.json(
        { error: 'Business ID is required' },
        { status: 400 }
      )
    }

    const whereClause: any = { businessId }
    if (postId) {
      whereClause.postId = postId
    }

    const campaigns = await prisma.adCampaign.findMany({
      where: whereClause,
      include: {
        post: {
          select: {
            title: true,
            caption: true,
            publishedAt: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Calculate campaign metrics
    const campaignSummary = campaigns.reduce((acc, campaign) => {
      acc.totalCampaigns += 1
      acc.totalSpent += campaign.spent
      acc.totalImpressions += campaign.impressions
      acc.totalClicks += campaign.clicks
      
      if (campaign.status === 'active') {
        acc.activeCampaigns += 1
      }
      
      return acc
    }, {
      totalCampaigns: 0,
      activeCampaigns: 0,
      totalSpent: 0,
      totalImpressions: 0,
      totalClicks: 0
    })

    // Calculate average CTR
    const avgCTR = campaignSummary.totalImpressions > 0 
      ? (campaignSummary.totalClicks / campaignSummary.totalImpressions * 100).toFixed(2)
      : '0.00'

    return NextResponse.json({
      success: true,
      campaigns: campaigns.map(campaign => ({
        ...campaign,
        interests: JSON.parse(campaign.interests),
        ctr: campaign.impressions > 0 
          ? (campaign.clicks / campaign.impressions * 100).toFixed(2)
          : '0.00',
        costPerClick: campaign.clicks > 0 
          ? (campaign.spent / campaign.clicks).toFixed(2)
          : '0.00'
      })),
      summary: {
        ...campaignSummary,
        avgCTR: parseFloat(avgCTR),
        avgCostPerClick: campaignSummary.totalClicks > 0 
          ? (campaignSummary.totalSpent / campaignSummary.totalClicks).toFixed(2)
          : '0.00'
      }
    })

  } catch (error) {
    console.error('Error fetching ad campaigns:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT - Update ad campaign (pause/resume)
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { campaignId, status } = body

    if (!campaignId || !status) {
      return NextResponse.json(
        { error: 'Campaign ID and status are required' },
        { status: 400 }
      )
    }

    if (!['active', 'paused', 'completed'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      )
    }

    const campaign = await prisma.adCampaign.update({
      where: { id: campaignId },
      data: { 
        status,
        updatedAt: new Date()
      },
      include: {
        post: {
          select: {
            title: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      campaign,
      message: `Campaign ${status} successfully`
    })

  } catch (error) {
    console.error('Error updating ad campaign:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
