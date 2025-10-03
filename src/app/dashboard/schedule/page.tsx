'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'

interface ScheduledPost {
  id: string
  title: string
  caption: string
  platforms: string
  scheduledAt: string
  status: string
  business: {
    name: string
    category: string
  }
  schedules: Array<{
    platform: string
    scheduledAt: string
    status: string
  }>
}

export default function SchedulePage() {
  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPost[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchScheduledPosts()
  }, [])

  const fetchScheduledPosts = async () => {
    try {
      // For demo purposes, using a demo business ID
      const response = await fetch('/api/posts?businessId=demo-business-id&status=scheduled')
      const data = await response.json()
      
      if (response.ok) {
        setScheduledPosts(data.posts || [])
      } else {
        console.error('Failed to fetch scheduled posts:', data.error)
      }
    } catch (error) {
      console.error('Error fetching scheduled posts:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  const getPlatformColor = (platform: string) => {
    switch (platform) {
      case 'instagram': return 'bg-pink-500'
      case 'facebook': return 'bg-blue-600'
      case 'whatsapp': return 'bg-green-500'
      default: return 'bg-gray-500'
    }
  }

  if (loading) {
    return (
      <div className="px-4 py-6 sm:px-0">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading scheduled posts...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Scheduled Posts</h1>
          <p className="text-gray-600 mt-2">
            Manage your scheduled social media posts across all platforms.
          </p>
        </div>

        {scheduledPosts.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-white shadow rounded-lg p-8 max-w-md mx-auto">
              <h2 className="text-xl font-medium text-gray-900 mb-4">No Scheduled Posts</h2>
              <p className="text-gray-500 mb-6">
                You don't have any scheduled posts yet. Create a post and schedule it to see it here.
              </p>
              <Button asChild>
                <a href="/dashboard/compose">Create New Post</a>
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {scheduledPosts.map((post) => {
              const platforms = JSON.parse(post.platforms)
              
              return (
                <div key={post.id} className="bg-white shadow rounded-lg overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                          {post.title}
                        </h3>
                        <p className="text-gray-600 mb-4 line-clamp-3">
                          {post.caption}
                        </p>
                        
                        <div className="flex flex-wrap gap-2 mb-4">
                          {platforms.map((platform: string) => (
                            <span
                              key={platform}
                              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium text-white ${getPlatformColor(platform)}`}
                            >
                              {platform.charAt(0).toUpperCase() + platform.slice(1)}
                            </span>
                          ))}
                        </div>

                        <div className="text-sm text-gray-500">
                          <p>Scheduled for: {formatDate(post.scheduledAt)}</p>
                          <p>Status: <span className="capitalize">{post.status}</span></p>
                        </div>
                      </div>
                      
                      <div className="ml-6 flex flex-col gap-2">
                        <Button variant="outline" size="sm">
                          Edit
                        </Button>
                        <Button variant="destructive" size="sm">
                          Cancel
                        </Button>
                      </div>
                    </div>

                    {/* Platform-specific schedules */}
                    {post.schedules && post.schedules.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <h4 className="text-sm font-medium text-gray-900 mb-2">Platform Schedule Details:</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {post.schedules.map((schedule, index) => (
                            <div key={index} className="bg-gray-50 rounded-lg p-3">
                              <div className="flex items-center justify-between">
                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium text-white ${getPlatformColor(schedule.platform)}`}>
                                  {schedule.platform.charAt(0).toUpperCase() + schedule.platform.slice(1)}
                                </span>
                                <span className={`text-xs px-2 py-1 rounded-full ${
                                  schedule.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                  schedule.status === 'published' ? 'bg-green-100 text-green-800' :
                                  'bg-red-100 text-red-800'
                                }`}>
                                  {schedule.status}
                                </span>
                              </div>
                              <p className="text-xs text-gray-600 mt-1">
                                {formatDate(schedule.scheduledAt)}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
