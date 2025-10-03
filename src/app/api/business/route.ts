import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, industry, description, website, socialGoals, targetAudience, contentTypes } = body

    // Validate required fields
    if (!name || !industry || !description || !targetAudience) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Create business profile
    const business = await prisma.business.create({
      data: {
        name,
        industry,
        description,
        website: website || null,
        socialGoals: JSON.stringify(socialGoals || []),
        targetAudience,
        contentTypes: JSON.stringify(contentTypes || []),
        createdAt: new Date(),
        updatedAt: new Date()
      }
    })

    // Trigger webhook for business registration
    await triggerWebhook('business.registered', {
      businessId: business.id,
      name: business.name,
      industry: business.industry,
      timestamp: new Date().toISOString()
    })

    return NextResponse.json({
      success: true,
      business: {
        id: business.id,
        name: business.name,
        industry: business.industry,
        description: business.description,
        website: business.website,
        socialGoals: JSON.parse(business.socialGoals),
        targetAudience: business.targetAudience,
        contentTypes: JSON.parse(business.contentTypes),
        createdAt: business.createdAt
      }
    })

  } catch (error) {
    console.error('Business creation error:', error)
    return NextResponse.json(
      { error: 'Failed to create business profile' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const businessId = searchParams.get('businessId')

    if (!businessId) {
      return NextResponse.json(
        { error: 'Business ID is required' },
        { status: 400 }
      )
    }

    const business = await prisma.business.findUnique({
      where: { id: businessId }
    })

    if (!business) {
      return NextResponse.json(
        { error: 'Business not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      business: {
        id: business.id,
        name: business.name,
        industry: business.industry,
        description: business.description,
        website: business.website,
        socialGoals: JSON.parse(business.socialGoals),
        targetAudience: business.targetAudience,
        contentTypes: JSON.parse(business.contentTypes),
        createdAt: business.createdAt
      }
    })

  } catch (error) {
    console.error('Business fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch business profile' },
      { status: 500 }
    )
  }
}

// Webhook function to trigger real-time events
async function triggerWebhook(event: string, data: any) {
  try {
    // In a real application, you would send this to your webhook URL
    // For demo purposes, we'll log it and store it in a simple webhook log
    const webhookPayload = {
      event,
      data,
      timestamp: new Date().toISOString(),
      id: `webhook_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    }

    console.log('🔔 Webhook triggered:', webhookPayload)

    // Store webhook event for demo purposes
    // In production, you'd send this to external webhook URLs
    global.webhookEvents = global.webhookEvents || []
    global.webhookEvents.push(webhookPayload)

    // Keep only last 100 events
    if (global.webhookEvents.length > 100) {
      global.webhookEvents = global.webhookEvents.slice(-100)
    }

    return true
  } catch (error) {
    console.error('Webhook trigger error:', error)
    return false
  }
}

// Export the webhook function for use in other API routes
export { triggerWebhook }
