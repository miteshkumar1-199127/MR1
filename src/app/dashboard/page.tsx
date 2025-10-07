'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import PromotePostModal from '@/components/PromotePostModal'
import PostsSlider from '@/components/PostsSlider'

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
  productId?: string
  productImageData?: string
  productImageUrl?: string
  productImageType?: string
  productImageName?: string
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
  const { data: session, status } = useSession()
  const [ideas, setIdeas] = useState<Idea[]>([])
  const [recentPosts, setRecentPosts] = useState<Post[]>([])
  const [upcomingSchedules, setUpcomingSchedules] = useState<ScheduleItem[]>([])
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [promoteModalOpen, setPromoteModalOpen] = useState(false)
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)
  const [expandedIdeas, setExpandedIdeas] = useState<Set<number>>(new Set())

  useEffect(() => {
    if (status === 'authenticated' && session?.user?.id) {
      fetchDashboardData()
    }
  }, [status, session])

  const fetchDashboardData = useCallback(async (forceRefresh = false) => {
    if (!session?.user?.id) return
    
    setLoading(true)
    try {
      // Use user ID as business ID for now, or get from user's business data
      const userId = session.user.id
      const cacheKey = `dashboard-data-${userId}`
      const cachedData = sessionStorage.getItem(cacheKey)
      const cacheTime = sessionStorage.getItem(cacheKey + '-time')
      
      // Use cache if less than 2 minutes old and not forcing refresh
      if (!forceRefresh && cachedData && cacheTime && Date.now() - parseInt(cacheTime) < 120000) {
        const data = JSON.parse(cachedData)
        setIdeas(data.ideas || [])
        setRecentPosts(data.posts || [])
        setUpcomingSchedules(data.schedules || [])
        setAnalytics(data.analytics)
        setLoading(false)
        return
      }

      // Get business data from localStorage for personalized ideas
      const storedBusinessId = localStorage.getItem('businessId') || userId
      const storedBusinessData = localStorage.getItem('businessData')
      let businessCategory = 'general'
      
      if (storedBusinessData) {
        try {
          const businessData = JSON.parse(storedBusinessData)
          businessCategory = businessData.industry || 'general'
        } catch (error) {
          console.error('Error parsing business data:', error)
        }
      }

      // Prioritize critical data first - load posts and analytics immediately
      const criticalPromises = [
        fetch(`/api/posts?userId=${userId}&limit=5`).catch(() => ({ json: () => ({ posts: [] }) })),
        fetch(`/api/analytics?userId=${userId}&timeRange=30`).catch(() => ({ json: () => ({ data: null }) }))
      ]

      const [postsRes, analyticsRes] = await Promise.all(criticalPromises)
      const [postsData, analyticsData] = await Promise.all([
        postsRes.json(),
        analyticsRes.json()
      ])

      // Set critical data immediately
      setRecentPosts((postsData.posts || []).slice(0, 5))
      if (analyticsData.data) {
        setAnalytics({
          totalPosts: analyticsData.data.totals.posts,
          totalImpressions: analyticsData.data.totals.impressions,
          totalLikes: analyticsData.data.totals.likes,
          totalComments: analyticsData.data.totals.comments,
          engagementRate: analyticsData.data.totals.engagementRate
        })
      }

      // Load non-critical data in background
      setTimeout(async () => {
        try {
          const [ideasRes, schedulerRes] = await Promise.all([
            fetch('/api/ai/ideas', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ 
                category: businessCategory, 
                userId: userId,
                businessId: storedBusinessId
              })
            }).catch(() => ({ json: () => ({ ideas: [] }) })),
            fetch(`/api/scheduler?userId=${userId}`).catch(() => ({ json: () => ({ data: { upcomingSchedules: [] } }) }))
          ])

          const [ideasData, schedulerData] = await Promise.all([
            ideasRes.json(),
            schedulerRes.json()
          ])

          const transformedIdeas = (ideasData.ideas || []).map((idea: any, index: number) => ({
            id: `idea-${index}`,
            title: idea.title,
            content: idea.caption || idea.content || '',
            platforms: ['instagram', 'facebook', 'whatsapp'],
            category: ideasData.category || 'general'
          }))
          
          setIdeas(transformedIdeas)
          setUpcomingSchedules((schedulerData.data?.upcomingSchedules || []).slice(0, 4))

          // Cache the complete data
          const cacheData = {
            ideas: transformedIdeas,
            posts: postsData.posts || [],
            schedules: schedulerData.data?.upcomingSchedules || [],
            analytics: analyticsData.data ? {
              totalPosts: analyticsData.data.totals.posts,
              totalImpressions: analyticsData.data.totals.impressions,
              totalLikes: analyticsData.data.totals.likes,
              totalComments: analyticsData.data.totals.comments,
              engagementRate: analyticsData.data.totals.engagementRate
            } : null
          }
          sessionStorage.setItem(cacheKey, JSON.stringify(cacheData))
          sessionStorage.setItem(cacheKey + '-time', Date.now().toString())
        } catch (error) {
          console.error('Error fetching non-critical data:', error)
        }
      }, 100)

    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }, [session])

  // Memoized utility functions
  const formatNumber = useMemo(() => (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
    return num.toString()
  }, [])

  const formatTimeUntil = useMemo(() => (milliseconds: number) => {
    if (milliseconds <= 0) return 'Due now'
    
    const minutes = Math.floor(milliseconds / (1000 * 60))
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)
    
    if (days > 0) return `${days}d ${hours % 24}h`
    if (hours > 0) return `${hours}h ${minutes % 60}m`
    return `${minutes}m`
  }, [])

  const platformColors = useMemo(() => ({
    instagram: 'bg-pink-100 text-pink-800',
    facebook: 'bg-blue-100 text-blue-800',
    whatsapp: 'bg-green-100 text-green-800'
  }), [])

  const statusColors = useMemo(() => ({
    draft: 'bg-gray-100 text-gray-800',
    scheduled: 'bg-yellow-100 text-yellow-800',
    published: 'bg-green-100 text-green-800'
  }), [])

  const getPlatformColor = useCallback((platform: string) => {
    return platformColors[platform as keyof typeof platformColors] || 'bg-gray-100 text-gray-800'
  }, [platformColors])

  const getStatusColor = useCallback((status: string) => {
    return statusColors[status as keyof typeof statusColors] || 'bg-gray-100 text-gray-800'
  }, [statusColors])

  const handlePromotePost = useCallback((post: Post) => {
    setSelectedPost(post)
    setPromoteModalOpen(true)
  }, [])

  const handlePromoteSuccess = useCallback(() => {
    setPromoteModalOpen(false)
    setSelectedPost(null)
  }, [])

  // Use idea function - same as in Ideas page
  const useIdea = useCallback((idea: Idea) => {
    // Transform the dashboard idea format to match the Ideas page format
    const ideaForCompose = {
      title: idea.title,
      caption: idea.content,
      hashtags: '', // Dashboard ideas don't have hashtags, but compose page expects this field
      platforms: idea.platforms
    }
    localStorage.setItem('selectedIdea', JSON.stringify(ideaForCompose))
    window.location.href = '/dashboard/compose'
  }, [])

  // Toggle expanded state for ideas
  const toggleExpanded = useCallback((index: number) => {
    setExpandedIdeas(prev => {
      const newSet = new Set(prev)
      if (newSet.has(index)) {
        newSet.delete(index)
      } else {
        newSet.add(index)
      }
      return newSet
    })
  }, [])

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
    <div className="p-4 sm:p-6 space-y-6 sm:space-y-8 max-w-full overflow-x-hidden">
      {/* AI Assistant Section */}
      <div className="relative bg-gradient-to-br from-gray-900 via-slate-900 to-gray-800 rounded-2xl p-6 mb-8 border border-gray-700/50 shadow-2xl overflow-hidden">
        {/* Simplified background */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-purple-500/10"></div>
        </div>
        
        {/* Static indicators */}
        <div className="absolute top-3 right-3 w-1.5 h-1.5 bg-cyan-400 rounded-full"></div>
        <div className="absolute bottom-3 left-3 w-1 h-1 bg-purple-400 rounded-full"></div>
        
        <div className="relative z-10">
          {/* AI Header */}
          <div className="flex items-center gap-3 mb-4">
            <div className="relative">
              <img src="/smblogo.png" alt="AI Assistant" className="h-9 w-9 rounded-lg shadow-md" />
              <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full border border-gray-900 flex items-center justify-center">
                <div className="w-1 h-1 bg-white rounded-full animate-pulse"></div>
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white">AI Assistant</h3>
                <div className="flex items-center gap-1.5 px-2 py-0.5 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-full border border-cyan-400/30">
                  <div className="flex gap-0.5">
                    <div className="w-0.5 h-0.5 bg-cyan-400 rounded-full animate-bounce"></div>
                    <div className="w-0.5 h-0.5 bg-cyan-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                    <div className="w-0.5 h-0.5 bg-cyan-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                  </div>
                  <span className="text-xs text-cyan-300 font-medium">Active</span>
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">AI-Powered Insights • Real-time Analysis</p>
            </div>
          </div>

          {/* Enhanced Chat Interface */}
          <div className="space-y-3">
            {/* AI Message 1 - Performance Analysis */}
            <div className="flex gap-3">
              <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div className="flex-1">
                <div className="bg-gradient-to-r from-slate-700/80 to-slate-600/80 backdrop-blur-sm rounded-xl rounded-tl-sm p-3 border border-slate-600/50 shadow-md">
                  <div className="flex items-center gap-1.5 mb-2">
                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse"></div>
                    <span className="text-xs font-medium text-blue-300">Performance Analysis</span>
                  </div>
                  <p className="text-xs text-gray-200 leading-relaxed">
                    {analytics ? (
                      analytics.totalPosts === 0 ? (
                        "I'm ready to help you build and optimize your social media presence. Let's start by creating engaging content that resonates with your audience."
                      ) : (
                        `I've analyzed your social media performance: ${analytics.totalPosts} post${analytics.totalPosts !== 1 ? 's' : ''} published, ${formatNumber(analytics.totalImpressions)} impressions, and ${analytics.engagementRate.toFixed(1)}% engagement rate. ${
                          analytics.totalImpressions > 0 && analytics.totalLikes > 0 
                            ? `Your content has generated ${formatNumber(analytics.totalLikes)} likes and ${formatNumber(analytics.totalComments)} comments.`
                            : analytics.totalImpressions > 0 
                              ? 'Your audience is discovering your content and engagement is building.'
                              : 'Your posts are live and actively being tracked. Analytics data updates in real-time as engagement occurs.'
                        }`
                      )
                    ) : (
                      "I'm ready to help you build and optimize your social media presence. Let's start by creating engaging content that resonates with your audience."
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* AI Message 2 - Recommendation */}
            <div className="flex gap-3">
              <div className="w-6 h-6 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div className="flex-1">
                <div className="bg-gradient-to-r from-slate-700/80 to-slate-600/80 backdrop-blur-sm rounded-xl rounded-tl-sm p-3 border border-slate-600/50 shadow-md">
                  <div className="flex items-center gap-1.5 mb-2">
                    <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-pulse"></div>
                    <span className="text-xs font-medium text-purple-300">AI Recommendation</span>
                  </div>
                  <p className="text-xs text-gray-200 leading-relaxed mb-3">
                    {analytics && analytics.totalPosts > 0 ? (
                      analytics.totalPosts < 5 ? 
                        "Based on your current activity, I recommend creating 2-3 more posts this week to establish a consistent posting schedule and build audience engagement." :
                        analytics.engagementRate < 2 ? 
                          "Your reach is good, but engagement could be improved. Try creating interactive content like polls, questions, or behind-the-scenes content to boost interaction rates." :
                          "Excellent engagement! Consider scheduling your content in advance and promoting your best-performing posts to reach a wider audience."
                    ) : (
                      "Let's start your social media journey! I suggest creating your first post that showcases what makes your business unique and valuable to your audience."
                    )}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {analytics && analytics.totalPosts > 0 ? (
                      analytics.totalPosts < 5 ? (
                        <Link href="/dashboard/compose">
                          <Button size="sm" className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white text-xs px-3 py-1.5 shadow-md shadow-cyan-500/25 border-0">
                            Create Post
                          </Button>
                        </Link>
                      ) : analytics.engagementRate < 2 ? (
                        <>
                          <Link href="/dashboard/ideas">
                            <Button size="sm" className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white text-xs px-3 py-1.5 shadow-md shadow-cyan-500/25 border-0">
                              Get Ideas
                            </Button>
                          </Link>
                          <Link href="/dashboard/compose">
                            <Button size="sm" className="bg-slate-600/80 hover:bg-slate-500/80 text-cyan-300 border border-cyan-400/30 text-xs px-3 py-1.5">
                              Interactive Content
                            </Button>
                          </Link>
                        </>
                      ) : (
                        <>
                          <Link href="/dashboard/schedule">
                            <Button size="sm" className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white text-xs px-3 py-1.5 shadow-md shadow-cyan-500/25 border-0">
                              Schedule Posts
                            </Button>
                          </Link>
                          <Button size="sm" className="bg-slate-600/80 hover:bg-slate-500/80 text-cyan-300 border border-cyan-400/30 text-xs px-3 py-1.5">
                            Promote Posts
                          </Button>
                        </>
                      )
                    ) : (
                      <Link href="/dashboard/compose">
                        <Button size="sm" className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white text-xs px-3 py-1.5 shadow-md shadow-cyan-500/25 border-0">
                          Create First Post
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Typing Indicator */}
            <div className="flex gap-3">
              <div className="w-6 h-6 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="flex-1">
                <div className="bg-gradient-to-r from-slate-700/60 to-slate-600/60 backdrop-blur-sm rounded-xl rounded-tl-sm p-2.5 border border-slate-600/30 shadow-md">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-0.5">
                      <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                      <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                    </div>
                    <span className="text-xs text-green-300">Monitoring your social media performance...</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* AI-Generated Content Ideas Widget */}
        <div className="relative bg-gradient-to-br from-white via-purple-50/30 to-blue-50/30 backdrop-blur-sm rounded-2xl shadow-xl border border-purple-200/50 p-6 card-hover hover-lift overflow-hidden">
          {/* AI Background Pattern */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-4 right-8 w-16 h-16 bg-gradient-to-br from-purple-400 to-blue-500 rounded-full blur-xl"></div>
            <div className="absolute bottom-6 left-6 w-12 h-12 bg-gradient-to-br from-cyan-400 to-purple-500 rounded-full blur-lg"></div>
          </div>
          
          <div className="relative z-10">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  {/* AI Activity Indicator */}
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full border-2 border-white flex items-center justify-center">
                    <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-gray-900">AI Content Ideas</h2>
                    <div className="flex items-center gap-1 px-2 py-0.5 bg-gradient-to-r from-purple-100 to-blue-100 rounded-full border border-purple-200">
                      <div className="flex gap-0.5">
                        <div className="w-1 h-1 bg-purple-500 rounded-full animate-bounce"></div>
                        <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                        <div className="w-1 h-1 bg-cyan-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                      </div>
                      <span className="text-xs text-purple-700 font-medium ml-1">Generating</span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">Powered by AI • Personalized for your business</p>
                </div>
              </div>
              <Link href="/dashboard/ideas">
                <Button variant="outline" size="sm" className="hover:bg-purple-50 hover:border-purple-300 border-purple-200">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  View All
                </Button>
              </Link>
            </div>
            
            {ideas.length > 0 ? (
              <div className="space-y-4">
                {ideas.map((idea, index) => (
                  <div key={index} className="relative group">
                    {/* AI-Generated Content Card */}
                    <div className="relative bg-white/80 backdrop-blur-sm rounded-xl border border-purple-100/50 p-4 shadow-sm hover:shadow-md transition-all duration-300 hover:border-purple-200">
                      {/* Content */}
                      <div>
                        <div className="mb-3">
                          <h3 className="font-semibold text-gray-900 mb-2">{idea.title}</h3>
                          <div className="text-sm text-gray-600 leading-relaxed">
                            {expandedIdeas.has(index) ? (
                              <p>{idea.content}</p>
                            ) : (
                              <p className="line-clamp-2">{idea.content}</p>
                            )}
                            {idea.content.length > 150 && (
                              <button
                                onClick={() => toggleExpanded(index)}
                                className="text-purple-600 hover:text-purple-700 text-xs font-medium mt-1 inline-flex items-center gap-1"
                              >
                                {expandedIdeas.has(index) ? (
                                  <>
                                    <span>Show less</span>
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                                    </svg>
                                  </>
                                ) : (
                                  <>
                                    <span>Read more</span>
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                        
                        {/* Platforms and Action */}
                        <div className="flex justify-between items-center">
                          <div className="flex flex-wrap gap-1.5">
                            {idea.platforms.map((platform) => (
                              <span key={platform} className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium ${getPlatformColor(platform)}`}>
                                {platform.toLowerCase() === 'facebook' && (
                                  <img 
                                    src="/fb-logo.png" 
                                    alt="Facebook" 
                                    className="w-3 h-3"
                                  />
                                )}
                                {platform.toLowerCase() === 'instagram' && (
                                  <img 
                                    src="/instagram-logo.webp" 
                                    alt="Instagram" 
                                    className="w-3 h-3"
                                  />
                                )}
                                {platform.toLowerCase() === 'whatsapp' && (
                                  <img 
                                    src="/whatsapp-logo.webp" 
                                    alt="WhatsApp" 
                                    className="w-3 h-3"
                                  />
                                )}
                                {platform}
                              </span>
                            ))}
                          </div>
                          
                          {/* Enhanced Use Button */}
                          <Button
                            size="sm"
                            onClick={() => useIdea(idea)}
                            className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white text-xs px-4 py-2 h-8 ml-3 shadow-md hover:shadow-lg transition-all duration-300 border-0 group-hover:scale-105"
                          >
                            <svg className="w-3.5 h-3.5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                            </svg>
                            Use this
                          </Button>
                        </div>
                      </div>
                      
                      {/* Subtle AI Pattern Overlay */}
                      <div className="absolute inset-0 opacity-5 pointer-events-none">
                        <div className="absolute top-2 right-2 w-2 h-2 bg-purple-400 rounded-full"></div>
                        <div className="absolute bottom-2 left-2 w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="relative">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full border-2 border-white flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">AI is Ready to Help!</h3>
                <p className="text-gray-500 mb-4 max-w-sm mx-auto">Let our AI generate personalized content ideas tailored to your business and audience.</p>
                <Link href="/dashboard/ideas">
                  <Button className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white shadow-lg hover:shadow-xl transition-all duration-300">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Generate AI Ideas
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Recent Posts Widget */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6 card-hover hover-lift">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-gray-900">Recent Posts</h2>
            </div>
            <div className="flex gap-2">
              <Button 
                size="sm" 
                variant="outline" 
                onClick={() => fetchDashboardData(true)}
                className="hover:bg-gray-50 hover:border-gray-300"
                disabled={loading}
              >
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                {loading ? 'Refreshing...' : 'Refresh'}
              </Button>
              <Link href="/dashboard/compose">
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Create Post
                </Button>
              </Link>
              <Link href="/dashboard/posts">
                <Button variant="outline" size="sm" className="hover:bg-blue-50 hover:border-blue-300">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  View All
                </Button>
              </Link>
            </div>
          </div>
          
          {recentPosts.length > 0 ? (
            <div className="space-y-4">
              {recentPosts.map((post) => (
                <div key={post.id} className="group relative bg-gradient-to-r from-white to-gray-50/50 rounded-xl border border-gray-200/60 p-4 hover:shadow-md hover:border-blue-200/60 transition-all duration-300">
                  {/* Post Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-gray-900 text-base leading-tight">{post.title}</h3>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(post.status)} flex-shrink-0`}>
                          {post.status}
                        </span>
                      </div>
                      
                      {/* Platforms */}
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {(() => {
                          try {
                            const platforms = typeof post.platforms === 'string' ? JSON.parse(post.platforms) : post.platforms
                            return Array.isArray(platforms) ? platforms.map((platform: string) => (
                              <span key={platform} className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium ${getPlatformColor(platform)}`}>
                                {platform.toLowerCase() === 'facebook' && (
                                  <img 
                                    src="/fb-logo.png" 
                                    alt="Facebook" 
                                    className="w-3 h-3"
                                  />
                                )}
                                {platform.toLowerCase() === 'instagram' && (
                                  <img 
                                    src="/instagram-logo.webp" 
                                    alt="Instagram" 
                                    className="w-3 h-3"
                                  />
                                )}
                                {platform.toLowerCase() === 'whatsapp' && (
                                  <img 
                                    src="/whatsapp-logo.webp" 
                                    alt="WhatsApp" 
                                    className="w-3 h-3"
                                  />
                                )}
                                {platform}
                              </span>
                            )) : []
                          } catch (error) {
                            console.error('Error parsing platforms:', error)
                            return []
                          }
                        })()}
                      </div>
                    </div>
                  </div>

                  {/* Post Content */}
                  <div className="flex gap-4 mb-4">
                    {/* Product Image */}
                    {(post.productImageData || post.productImageUrl) && (
                      <div className="flex-shrink-0">
                        <div className="w-20 h-20 bg-gray-200 rounded-xl overflow-hidden border border-gray-300 shadow-sm">
                          <img
                            src={
                              post.productImageData 
                                ? `data:${post.productImageType || 'image/jpeg'};base64,${post.productImageData}`
                                : post.productImageUrl
                            }
                            alt={post.productImageName || post.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              target.parentElement!.innerHTML = `
                                <div class="w-full h-full flex items-center justify-center bg-gray-100">
                                  <svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                  </svg>
                                </div>
                              `;
                            }}
                          />
                        </div>
                        {post.productImageName && (
                          <div className="mt-2">
                            <div className="flex items-center gap-1 px-2 py-1 bg-blue-50 rounded-md text-xs">
                              <svg className="w-3 h-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                              </svg>
                              <span className="text-blue-700 font-medium">Product</span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {/* Post Text Content */}
                    <div className="flex-1 min-w-0">
                      <div className="bg-gray-50/80 rounded-lg p-3 border border-gray-200/50">
                        <div className="text-sm text-gray-700 leading-relaxed">
                          {post.caption.length > 120 ? (
                            <>
                              <p className="mb-2">
                                {post.caption.substring(0, 120)}...
                              </p>
                              <button className="text-blue-600 hover:text-blue-700 text-xs font-medium inline-flex items-center gap-1">
                                <span>Read more</span>
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                              </button>
                            </>
                          ) : (
                            <p>{post.caption}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Post Metrics & Actions */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    {post.status === 'published' ? (
                      <>
                        {/* Engagement Metrics */}
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-1.5">
                            <div className="w-6 h-6 bg-blue-50 rounded-full flex items-center justify-center">
                              <svg className="w-3 h-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </div>
                            <span className="text-sm font-medium text-gray-900">{formatNumber(post.impressions)}</span>
                            <span className="text-xs text-gray-500">views</span>
                          </div>
                          
                          <div className="flex items-center gap-1.5">
                            <div className="w-6 h-6 bg-red-50 rounded-full flex items-center justify-center">
                              <svg className="w-3 h-3 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                              </svg>
                            </div>
                            <span className="text-sm font-medium text-gray-900">{formatNumber(post.likes)}</span>
                            <span className="text-xs text-gray-500">likes</span>
                          </div>
                          
                          <div className="flex items-center gap-1.5">
                            <div className="w-6 h-6 bg-green-50 rounded-full flex items-center justify-center">
                              <svg className="w-3 h-3 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                              </svg>
                            </div>
                            <span className="text-sm font-medium text-gray-900">{formatNumber(post.comments)}</span>
                            <span className="text-xs text-gray-500">comments</span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                          <div className="text-right mr-3">
                            <div className="text-sm font-semibold text-purple-600">
                              {((post.likes + post.comments) / Math.max(post.impressions, 1) * 100).toFixed(1)}%
                            </div>
                            <div className="text-xs text-gray-500">engagement</div>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handlePromotePost(post)}
                            className="text-xs px-3 py-1.5 h-7 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700"
                          >
                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                            </svg>
                            Promote
                          </Button>
                        </div>
                      </>
                    ) : (
                      <div className="flex items-center justify-between w-full">
                        <div className="text-sm text-gray-500">
                          Created {new Date(post.createdAt).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-2">
                          <Link href="/dashboard/compose">
                            <Button size="sm" variant="outline" className="text-xs px-3 py-1.5 h-7">
                              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                              Edit
                            </Button>
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Hover Effect Indicator */}
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No posts created yet</h3>
              <p className="text-gray-500 mb-4">Start creating engaging content for your social media channels</p>
              <Link href="/dashboard/compose">
                <Button className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Create Your First Post
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Scheduler/Calendar Widget */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6 card-hover hover-lift">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-teal-600 rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-gray-900">Upcoming Posts</h2>
            </div>
            <Link href="/dashboard/scheduler">
              <Button variant="outline" size="sm" className="hover:bg-green-50 hover:border-green-300">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                View Calendar
              </Button>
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
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6 card-hover hover-lift">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-gray-900">Analytics Summary</h2>
            </div>
            <Link href="/dashboard/analytics">
              <Button variant="outline" size="sm" className="hover:bg-purple-50 hover:border-purple-300">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
                View Details
              </Button>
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

      {/* Published Posts Slider */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-50 via-blue-50 to-purple-50 rounded-2xl p-8 border border-indigo-200">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5"></div>
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900">Published Posts</h3>
              <div className="flex items-center gap-1 px-2 py-0.5 bg-gradient-to-r from-green-100 to-emerald-100 rounded-full border border-green-200">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-xs text-green-700 font-medium">Live</span>
              </div>
            </div>
            <Link href="/dashboard/posts">
              <Button variant="outline" size="sm" className="hover:bg-indigo-50 hover:border-indigo-300">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                View All
              </Button>
            </Link>
          </div>
          
          <PostsSlider posts={recentPosts.filter(post => post.status === 'published')} />
        </div>
        
        {/* Decorative elements */}
        <div className="absolute -top-2 -right-2 w-16 h-16 bg-gradient-to-br from-indigo-400/20 to-purple-400/20 rounded-full blur-xl"></div>
        <div className="absolute -bottom-4 -left-4 w-20 h-20 bg-gradient-to-br from-blue-400/10 to-indigo-400/10 rounded-full blur-2xl"></div>
      </div>

      {/* Promote Post Modal */}
      {selectedPost && session?.user?.id && (
        <PromotePostModal
          isOpen={promoteModalOpen}
          onClose={() => setPromoteModalOpen(false)}
          post={selectedPost}
          businessId={session.user.id}
          onSuccess={handlePromoteSuccess}
        />
      )}
    </div>
  )
}
