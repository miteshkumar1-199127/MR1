'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'

interface WebhookEvent {
  id: string
  event: string
  data: any
  timestamp: string
}

export default function WebhooksPage() {
  const [events, setEvents] = useState<WebhookEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('')
  const [autoRefresh, setAutoRefresh] = useState(false)

  const fetchEvents = async () => {
    try {
      const url = filter 
        ? `/api/webhooks?eventType=${filter}&limit=50`
        : '/api/webhooks?limit=50'
      
      const response = await fetch(url)
      const data = await response.json()
      
      if (data.success) {
        setEvents(data.events)
      }
    } catch (error) {
      console.error('Error fetching webhook events:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [filter])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (autoRefresh) {
      interval = setInterval(fetchEvents, 3000) // Refresh every 3 seconds
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [autoRefresh, filter])

  const triggerTestWebhook = async () => {
    try {
      await fetch('/api/webhooks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'test.manual',
          data: {
            message: 'Manual test webhook triggered',
            timestamp: new Date().toISOString(),
            source: 'webhook-viewer'
          }
        })
      })
      
      // Refresh events after triggering
      setTimeout(fetchEvents, 500)
    } catch (error) {
      console.error('Error triggering test webhook:', error)
    }
  }

  const getEventColor = (eventType: string) => {
    const colors = {
      'business.registered': 'bg-blue-100 text-blue-800',
      'post.created': 'bg-green-100 text-green-800',
      'post.scheduled': 'bg-yellow-100 text-yellow-800',
      'post.published': 'bg-purple-100 text-purple-800',
      'campaign.created': 'bg-pink-100 text-pink-800',
      'campaign.updated': 'bg-orange-100 text-orange-800',
      'analytics.generated': 'bg-indigo-100 text-indigo-800',
      'idea.generated': 'bg-teal-100 text-teal-800',
      'test.manual': 'bg-gray-100 text-gray-800'
    }
    return colors[eventType as keyof typeof colors] || 'bg-gray-100 text-gray-800'
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleString()
  }

  const eventTypes = [
    'business.registered',
    'post.created',
    'post.scheduled', 
    'post.published',
    'campaign.created',
    'campaign.updated',
    'analytics.generated',
    'idea.generated'
  ]

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading webhook events...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Webhook Events</h1>
          <p className="text-gray-600 mt-1">Real-time events from your social media assistant</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={autoRefresh ? "default" : "outline"}
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={autoRefresh ? "bg-green-600 hover:bg-green-700" : ""}
          >
            {autoRefresh ? '🔄 Auto Refresh ON' : '⏸️ Auto Refresh OFF'}
          </Button>
          <Button onClick={triggerTestWebhook} variant="outline">
            🧪 Test Webhook
          </Button>
          <Button onClick={fetchEvents} variant="outline">
            🔄 Refresh
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-wrap gap-2">
          <Button
            variant={filter === '' ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter('')}
          >
            All Events
          </Button>
          {eventTypes.map(type => (
            <Button
              key={type}
              variant={filter === type ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(type)}
            >
              {type}
            </Button>
          ))}
        </div>
      </div>

      {/* Events List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Recent Events ({events.length})
          </h2>
        </div>
        
        {events.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {events.map((event) => (
              <div key={event.id} className="p-4 hover:bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getEventColor(event.event)}`}>
                        {event.event}
                      </span>
                      <span className="text-sm text-gray-500">
                        {formatTimestamp(event.timestamp)}
                      </span>
                    </div>
                    
                    <div className="bg-gray-50 rounded-md p-3 mt-2">
                      <pre className="text-sm text-gray-700 whitespace-pre-wrap overflow-x-auto">
                        {JSON.stringify(event.data, null, 2)}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center">
            <div className="text-gray-400 mb-4">
              <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5-5-5h5v-12" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No webhook events yet</h3>
            <p className="text-gray-500 mb-4">
              {filter 
                ? `No events found for "${filter}". Try a different filter or trigger some actions.`
                : 'Start using the app to see real-time webhook events here.'
              }
            </p>
            <Button onClick={triggerTestWebhook} variant="outline">
              Trigger Test Event
            </Button>
          </div>
        )}
      </div>

      {/* Event Types Info */}
      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
        <h3 className="text-sm font-medium text-blue-900 mb-2">📡 Webhook Event Types</h3>
        <div className="text-sm text-blue-800 space-y-1">
          <p><strong>business.registered:</strong> New business profile created</p>
          <p><strong>post.created:</strong> New post created</p>
          <p><strong>post.scheduled:</strong> Post scheduled for publishing</p>
          <p><strong>post.published:</strong> Post automatically published with mock URLs</p>
          <p><strong>campaign.created:</strong> New ad campaign created</p>
          <p><strong>analytics.generated:</strong> Analytics data generated</p>
          <p><strong>idea.generated:</strong> AI content idea generated</p>
        </div>
      </div>
    </div>
  )
}
