'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'

interface AnalyticsData {
  totals: {
    posts: number
    impressions: number
    likes: number
    comments: number
    clicks: number
    engagementRate: number
  }
  platformStats: Record<string, {
    posts: number
    impressions: number
    likes: number
    comments: number
    clicks: number
  }>
  topPosts: Array<{
    id: string
    title: string
    caption: string
    platforms: string[]
    publishedAt: string
    impressions: number
    likes: number
    comments: number
    clicks: number
    engagementScore: number
    schedules: Array<{
      platform: string
      publishedUrl: string
    }>
  }>
  dailyAnalytics: Array<{
    date: string
    posts: number
    impressions: number
    likes: number
    comments: number
    clicks: number
  }>
  timeRange: number
}

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('30')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true)
      setError(null)
      try {
        // For demo purposes, using a mock business ID
        const businessId = 'demo-business-id'
        const response = await fetch(`/api/analytics?businessId=${businessId}&timeRange=${timeRange}`)
        const data = await response.json()
        
        if (data.success) {
          setAnalytics(data.data)
        } else {
          setError(data.error || 'Failed to fetch analytics')
        }
      } catch (err) {
        setError('Failed to fetch analytics data')
        console.error('Analytics fetch error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchAnalytics()
  }, [timeRange])

  const handleRefresh = async () => {
    setLoading(true)
    setError(null)
    try {
      const businessId = 'demo-business-id'
      const response = await fetch(`/api/analytics?businessId=${businessId}&timeRange=${timeRange}`)
      const data = await response.json()
      
      if (data.success) {
        setAnalytics(data.data)
      } else {
        setError(data.error || 'Failed to fetch analytics')
      }
    } catch (err) {
      setError('Failed to fetch analytics data')
      console.error('Analytics fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
    return num.toString()
  }

  const getPlatformColor = (platform: string) => {
    const colors = {
      instagram: 'from-pink-500 to-purple-600',
      facebook: 'from-blue-500 to-blue-600',
      whatsapp: 'from-green-500 to-green-600'
    }
    return colors[platform as keyof typeof colors] || 'from-gray-500 to-gray-600'
  }

  const getPlatformBadgeColor = (platform: string) => {
    const colors = {
      instagram: 'bg-pink-100 text-pink-800',
      facebook: 'bg-blue-100 text-blue-800',
      whatsapp: 'bg-green-100 text-green-800'
    }
    return colors[platform as keyof typeof colors] || 'bg-gray-100 text-gray-800'
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading analytics...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <h2 className="text-lg font-semibold text-red-800 mb-2">Error Loading Analytics</h2>
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={handleRefresh} className="bg-red-600 hover:bg-red-700">
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  if (!analytics) {
    return (
      <div className="container mx-auto p-6">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
          <h2 className="text-lg font-semibold text-yellow-800 mb-2">No Analytics Data</h2>
          <p className="text-yellow-600 mb-4">No published posts found for the selected time range.</p>
          <p className="text-sm text-gray-600">Try publishing some posts first or selecting a different time range.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
        <div className="flex gap-2">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
          <Button onClick={handleRefresh} variant="outline">
            Refresh
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Total Posts</h3>
          <p className="text-3xl font-bold text-blue-600">{analytics.totals.posts}</p>
          <p className="text-sm text-gray-500">Published posts</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Impressions</h3>
          <p className="text-3xl font-bold text-green-600">{formatNumber(analytics.totals.impressions)}</p>
          <p className="text-sm text-gray-500">Total reach</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Likes</h3>
          <p className="text-3xl font-bold text-red-600">{formatNumber(analytics.totals.likes)}</p>
          <p className="text-sm text-gray-500">Total likes</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Comments</h3>
          <p className="text-3xl font-bold text-purple-600">{formatNumber(analytics.totals.comments)}</p>
          <p className="text-sm text-gray-500">Total comments</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Engagement</h3>
          <p className="text-3xl font-bold text-orange-600">{analytics.totals.engagementRate.toFixed(1)}%</p>
          <p className="text-sm text-gray-500">Engagement rate</p>
        </div>
      </div>

      {/* Platform Performance */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Platform Performance</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(analytics.platformStats).map(([platform, stats]) => (
            <div key={platform} className={`text-center p-6 bg-gradient-to-r ${getPlatformColor(platform)} text-white rounded-lg`}>
              <h3 className="font-semibold text-lg capitalize mb-2">{platform}</h3>
              <div className="space-y-1">
                <p className="text-2xl font-bold">{formatNumber(stats.impressions)}</p>
                <p className="text-sm opacity-90">Impressions</p>
                <div className="flex justify-between text-sm opacity-75 mt-2">
                  <span>{stats.likes} likes</span>
                  <span>{stats.comments} comments</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Performing Posts */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Top Performing Posts</h2>
        <div className="overflow-x-auto">
          <table className="w-full table-auto">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Post</th>
                <th className="text-left py-3">Platforms</th>
                <th className="text-left py-3">Impressions</th>
                <th className="text-left py-3">Likes</th>
                <th className="text-left py-3">Comments</th>
                <th className="text-left py-3">Clicks</th>
                <th className="text-left py-3">Published</th>
                <th className="text-left py-3">Links</th>
              </tr>
            </thead>
            <tbody>
              {analytics.topPosts.map((post) => (
                <tr key={post.id} className="border-b hover:bg-gray-50">
                  <td className="py-3">
                    <div>
                      <div className="font-medium">{post.title}</div>
                      <div className="text-sm text-gray-500 truncate max-w-xs">{post.caption}</div>
                    </div>
                  </td>
                  <td className="py-3">
                    <div className="flex flex-wrap gap-1">
                      {post.platforms.map((platform) => (
                        <span key={platform} className={`px-2 py-1 rounded text-xs ${getPlatformBadgeColor(platform)}`}>
                          {platform}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 font-medium">{formatNumber(post.impressions)}</td>
                  <td className="py-3">{formatNumber(post.likes)}</td>
                  <td className="py-3">{formatNumber(post.comments)}</td>
                  <td className="py-3">{formatNumber(post.clicks)}</td>
                  <td className="py-3 text-sm text-gray-500">
                    {new Date(post.publishedAt).toLocaleDateString()}
                  </td>
                  <td className="py-3">
                    <div className="space-y-1">
                      {post.schedules.map((schedule, index) => (
                        <a
                          key={index}
                          href={schedule.publishedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 text-xs block"
                        >
                          {schedule.platform}
                        </a>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Daily Analytics Chart */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Daily Performance</h2>
        <div className="overflow-x-auto">
          <div className="flex items-end space-x-2 h-64 min-w-full">
            {analytics.dailyAnalytics.map((day, index) => {
              const maxImpressions = Math.max(...analytics.dailyAnalytics.map(d => d.impressions))
              const height = maxImpressions > 0 ? (day.impressions / maxImpressions) * 200 : 0
              
              return (
                <div key={index} className="flex flex-col items-center min-w-0 flex-1">
                  <div className="text-xs text-gray-500 mb-2">{day.impressions}</div>
                  <div
                    className="bg-blue-500 rounded-t w-full min-h-1"
                    style={{ height: `${height}px` }}
                    title={`${day.date}: ${day.impressions} impressions, ${day.likes} likes, ${day.comments} comments`}
                  ></div>
                  <div className="text-xs text-gray-500 mt-2 transform -rotate-45 origin-left">
                    {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Analytics Rules Info */}
      <div className="bg-blue-50 p-6 rounded-lg">
        <h2 className="text-xl font-semibold mb-4 text-blue-800">How Analytics Are Generated</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-blue-700">
          <div>
            <h3 className="font-medium mb-2">Content Factors:</h3>
            <ul className="text-sm space-y-1">
              <li>• Longer captions (100+ chars) = +20% impressions</li>
              <li>• Very long captions (200+ chars) = +50% impressions</li>
              <li>• Posts with media = +40% impressions</li>
              <li>• Weekend posts = +30% engagement</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium mb-2">Platform Multipliers:</h3>
            <ul className="text-sm space-y-1">
              <li>• Instagram: Higher impressions, standard engagement</li>
              <li>• Facebook: Standard impressions, more comments</li>
              <li>• WhatsApp: Lower impressions, higher click-through</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
