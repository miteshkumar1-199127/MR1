import { NextRequest, NextResponse } from 'next/server'

// Global webhook events storage (in production, use Redis or database)
declare global {
  var webhookEvents: any[] | undefined
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '50')
    const eventType = searchParams.get('eventType')

    // Get webhook events from global storage
    let events = global.webhookEvents || []

    // Filter by event type if specified
    if (eventType) {
      events = events.filter(event => event.event === eventType)
    }

    // Sort by timestamp (newest first) and limit
    events = events
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit)

    return NextResponse.json({
      success: true,
      events,
      total: events.length,
      availableEventTypes: getAvailableEventTypes()
    })

  } catch (error) {
    console.error('Webhook fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch webhook events' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { event, data } = body

    if (!event || !data) {
      return NextResponse.json(
        { error: 'Event and data are required' },
        { status: 400 }
      )
    }

    // Create webhook payload
    const webhookPayload = {
      event,
      data,
      timestamp: new Date().toISOString(),
      id: `webhook_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    }

    console.log('🔔 Manual webhook triggered:', webhookPayload)

    // Store webhook event
    global.webhookEvents = global.webhookEvents || []
    global.webhookEvents.push(webhookPayload)

    // Keep only last 100 events
    if (global.webhookEvents.length > 100) {
      global.webhookEvents = global.webhookEvents.slice(-100)
    }

    return NextResponse.json({
      success: true,
      webhook: webhookPayload
    })

  } catch (error) {
    console.error('Manual webhook trigger error:', error)
    return NextResponse.json(
      { error: 'Failed to trigger webhook' },
      { status: 500 }
    )
  }
}

function getAvailableEventTypes() {
  return [
    'business.registered',
    'post.created',
    'post.scheduled',
    'post.published',
    'campaign.created',
    'campaign.updated',
    'analytics.generated',
    'idea.generated'
  ]
}

// Utility function to trigger webhooks from other parts of the app
export async function triggerWebhook(event: string, data: any) {
  try {
    const webhookPayload = {
      event,
      data,
      timestamp: new Date().toISOString(),
      id: `webhook_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    }

    console.log('🔔 Webhook triggered:', webhookPayload)

    // Store webhook event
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
