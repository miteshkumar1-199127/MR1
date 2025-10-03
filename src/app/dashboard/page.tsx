'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import PromotePostModal from '@/components/PromotePostModal'

interface Idea {
  id: string
  title: string
  content: string
  platforms: string[]
  category: string
}

interface Post {
  id: string
  title: string
  caption: string
  platforms: string[]
  status: string
  createdAt: string
  publishedAt?: string
  impressions: number
  likes: number
  comments: number
}

interface ScheduleItem {
  id: string
  postTitle: string
  platform: string
  scheduledAt: string
  timeUntilPublish: number
}

interface AnalyticsSummary {
  totalPosts: number
  totalImpressions: number
  totalLikes: number
  totalComments: number
  engagementRate: number
}

export default function DashboardPage() {
  const [ideas, setIdeas] = useState<Idea[]>([])
  const [recentPosts, setRecentPosts] = useState<Post[]>([])
  const [upcomingSchedules, setUpcomingSchedules] = useState<ScheduleItem[]>([])
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [promoteModalOpen, setPromoteModalOpen] = useState(false)
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)

  const businessId = 'demo-business-id' // Mock business ID

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    setLoading(true)
    try {
      // Fetch all data in parallel
      const [ideasRes, postsRes, schedulerRes, analyticsRes] = await Promise.all([
        fetch('/api/ai/ideas?category=general&count=3').catch(() => ({ json: () => ({ ideas: [] }) })),
        fetch(`/api/posts?businessId=${businessId}`).catch(() => ({ json: () => ({ posts: [] }) })),
        fetch('/api/scheduler').catch(() => ({ json: () => ({ data: { upcomingSchedules: [] } }) })),
        fetch(`/api/analytics?businessId=${businessId}&timeRange=30`).catch(() => ({ json: () => ({ data: null }) }))
      ])

      const [ideasData, postsData, schedulerData, analyticsData] = await Promise.all([
        ideasRes.json(),
        postsRes.json(),
        schedulerRes.json(),
        analyticsRes.json()
      ])

      setIdeas(ideasData.ideas || [])
      setRecentPosts((postsData.posts || []).slice(0, 5))
      setUpcomingSchedules((schedulerData.data?.upcomingSchedules || []).slice(0, 4))
      
      if (analyticsData.data) {
        setAnalytics({
          totalPosts: analyticsData.data.totals.posts,
          totalImpressions: analyticsData.data.totals.impressions,
          totalLikes: analyticsData.data.totals.likes,
          totalComments: analyticsData.data.totals.comments,
          engagementRate: analyticsData.data.totals.engagementRate
        })
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
    return num.toString()
  }

  const formatTimeUntil = (milliseconds: number) => {
    if (milliseconds <= 0) return 'Due now'
    
    const minutes = Math.floor(milliseconds / (1000 * 60))
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)
    
    if (days > 0) return `${days}d ${hours % 24}h`
    if (hours > 0) return `${hours}h ${minutes % 60}m`
    return `${minutes}m`
  }

  const getPlatformColor = (platform: string) => {
    const colors = {
      instagram: 'bg-pink-100 text-pink-800',
      facebook: 'bg-blue-100 text-blue-800',
      whatsapp: 'bg-green-100 text-green-800'
    }
    return colors[platform as keyof typeof colors] || 'bg-gray-100 text-gray-800'
  }

  const getStatusColor = (status: string) => {
    const colors = {
      draft: 'bg-gray-100 text-gray-800',
      scheduled: 'bg-yellow-100 text-yellow-800',
      published: 'bg-green-100 text-green-800'
    }
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800'
  }

  const handlePromotePost = (post: Post) => {
    setSelectedPost(post)
    setPromoteModalOpen(true)
  }

  const handlePromoteSuccess = () => {
    setPromoteModalOpen(false)
    setSelectedPost(null)
    // Optionally refresh data to show updated campaign info
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading dashboard...</p>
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
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back! Here's what's happening with your social media.</p>
        </div>
        <Button onClick={fetchDashboardData} variant="outline">
          Refresh
        </Button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Ideas Widget */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">💡 Content Ideas</h2>
            <Link href="/dashboard/ideas">
              <Button variant="outline" size="sm">View All</Button>
            </Link>
          </div>
          
          {ideas.length > 0 ? (
            <div className="space-y-3">
              {ideas.map((idea, index) => (
                <div key={index} className="p-3 bg-gray-50 rounded-lg">
                  <h3 className="font-medium text-gray-900 mb-1">{idea.title}</h3>
                  <p className="text-sm text-gray-600 mb-2 line-clamp-2">{idea.content}</p>
                  <div className="flex flex-wrap gap-1">
                    {idea.platforms.map((platform) => (
                      <span key={platform} className={`px-2 py-1 rounded text-xs ${getPlatformColor(platform)}`}>
                        {platform}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-3">No ideas generated yet</p>
              <Link href="/dashboard/ideas">
                <Button size="sm">Generate Ideas</Button>
              </Link>
            </div>
          )}
        </div>

        {/* Recent Posts Widget */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">📝 Recent Posts</h2>
            <Link href="/dashboard/compose">
              <Button variant="outline" size="sm">Create Post</Button>
            </Link>
          </div>
          
          {recentPosts.length > 0 ? (
            <div className="space-y-3">
              {recentPosts.map((post) => (
                <div key={post.id} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-medium text-gray-900 truncate flex-1">{post.title}</h3>
                    <span className={`px-2 py-1 rounded text-xs ml-2 ${getStatusColor(post.status)}`}>
                      {post.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2 line-clamp-2">{post.caption}</p>
                  <div className="flex justify-between items-center">
                    <div className="flex flex-wrap gap-1">
                      {JSON.parse(post.platforms).map((platform: string) => (
                        <span key={platform} className={`px-2 py-1 rounded text-xs ${getPlatformColor(platform)}`}>
                          {platform}
                        </span>
                      ))}
                    </div>
                    {post.status === 'published' && (
                      <div className="flex items-center gap-2">
                        <div className="text-xs text-gray-500">
                          {formatNumber(post.impressions)} views
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handlePromotePost(post)}
                          className="text-xs px-2 py-1 h-6"
                        >
                          Promote
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-3">No posts created yet</p>
              <Link href="/dashboard/compose">
                <Button size="sm">Create Your First Post</Button>
              </Link>
            </div>
          )}
        </div>

        {/* Scheduler/Calendar Widget */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">📅 Upcoming Posts</h2>
            <Link href="/dashboard/scheduler">
              <Button variant="outline" size="sm">View Calendar</Button>
            </Link>
          </div>
          
          {upcomingSchedules.length > 0 ? (
            <div className="space-y-3">
              {upcomingSchedules.map((schedule) => (
                <div key={schedule.id} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-medium text-gray-900 truncate flex-1">{schedule.postTitle}</h3>
                    <span className={`px-2 py-1 rounded text-xs ml-2 ${getPlatformColor(schedule.platform)}`}>
                      {schedule.platform}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">
                      {new Date(schedule.scheduledAt).toLocaleDateString()} at{' '}
                      {new Date(schedule.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="text-blue-600 font-medium">
                      {formatTimeUntil(schedule.timeUntilPublish)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-3">No posts scheduled</p>
              <Link href="/dashboard/schedule">
                <Button size="sm">Schedule Posts</Button>
              </Link>
            </div>
          )}
        </div>

        {/* Analytics Summary Widget */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">📊 Analytics Summary</h2>
            <Link href="/dashboard/analytics">
              <Button variant="outline" size="sm">View Details</Button>
            </Link>
          </div>
          
          {analytics ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{analytics.totalPosts}</div>
                  <div className="text-sm text-blue-800">Total Posts</div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{formatNumber(analytics.totalImpressions)}</div>
                  <div className="text-sm text-green-800">Impressions</div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-red-50 rounded-lg">
                  <div className="text-2xl font-bold text-red-600">{formatNumber(analytics.totalLikes)}</div>
                  <div className="text-sm text-red-800">Likes</div>
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">{analytics.engagementRate.toFixed(1)}%</div>
                  <div className="text-sm text-purple-800">Engagement</div>
                </div>
              </div>
              
              <div className="pt-2 border-t border-gray-200">
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-900">{formatNumber(analytics.totalComments)}</div>
                  <div className="text-sm text-gray-600">Comments this month</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-3">No analytics data available</p>
              <p className="text-sm text-gray-400">Publish some posts to see your performance</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">🚀 Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Link href="/dashboard/compose">
            <Button className="w-full bg-blue-600 hover:bg-blue-700">
              Create New Post
            </Button>
          </Link>
          <Link href="/dashboard/ideas">
            <Button variant="outline" className="w-full">
              Get Content Ideas
            </Button>
          </Link>
          <Link href="/dashboard/schedule">
            <Button variant="outline" className="w-full">
              Schedule Posts
            </Button>
          </Link>
          <Link href="/dashboard/analytics">
            <Button variant="outline" className="w-full">
              View Analytics
            </Button>
          </Link>
        </div>
      </div>

      {/* Promote Post Modal */}
      {selectedPost && (
        <PromotePostModal
          isOpen={promoteModalOpen}
          onClose={() => setPromoteModalOpen(false)}
          post={selectedPost}
          businessId={businessId}
          onSuccess={handlePromoteSuccess}
        />
      )}
    </div>
  )
}
