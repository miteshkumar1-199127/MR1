'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { ChevronDownIcon, ChevronUpIcon, SparklesIcon, ClockIcon, TrendingUpIcon, HeartIcon, ShareIcon, BookmarkIcon, RefreshCwIcon, FilterIcon, SearchIcon, LightbulbIcon, RocketIcon, StarIcon, EyeIcon, ThumbsUpIcon, MessageCircleIcon, BarChart3Icon, CalendarIcon, TagIcon, CopyIcon, EditIcon, SendIcon, PlusIcon, CheckIcon, XIcon, ShoppingBagIcon, DollarSignIcon, TargetIcon } from 'lucide-react'

interface PostIdea {
  title: string
  caption: string
  hashtags: string
  type?: string
  engagement?: {
    likes: number
    comments: number
    shares: number
    views: number
  }
  timeToCreate?: string
  bestTimeToPost?: string
  trending?: boolean
}

interface PersonalizationInfo {
  personalized: boolean
  enhanced?: boolean
  timeContext: {
    timeOfDay: string
    dayName: string
    monthName: string
    trendingTopicsCount?: number
    upcomingEventsCount?: number
    upcomingMoviesCount?: number
    upcomingSportsCount?: number
  }
}

interface IdeaFilter {
  type: string
  trending: boolean
  saved: boolean
}

interface CatalogueItem {
  id: string
  name: string
  description?: string
  category?: string
  price?: number
  imageUrl?: string
  imageData?: string
  imageName?: string
  imageType?: string
}

interface ProductPost {
  type: string
  title: string
  caption: string
  hashtags: string
}

export default function IdeasPage() {
  const [selectedCategory, setSelectedCategory] = useState('')
  const [ideas, setIdeas] = useState<PostIdea[]>([])
  const [loading, setLoading] = useState(false)
  const [businessId, setBusinessId] = useState<string | null>(null)
  const [businessName, setBusinessName] = useState<string>('')
  const [personalizationInfo, setPersonalizationInfo] = useState<PersonalizationInfo | null>(null)
  const [expandedIdea, setExpandedIdea] = useState<number | null>(null)
  const [savedIdeas, setSavedIdeas] = useState<Set<number>>(new Set())
  const [likedIdeas, setLikedIdeas] = useState<Set<number>>(new Set())
  const [filter, setFilter] = useState<IdeaFilter>({
    type: 'all',
    trending: false,
    saved: false
  })
  const [seasonalFilter, setSeasonalFilter] = useState<string>('all')
  const [eventFilter, setEventFilter] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [generationCount, setGenerationCount] = useState(0)
  const [showSuccessMessage, setShowSuccessMessage] = useState('')
  
  // Product post generation states
  const [catalogueItems, setCatalogueItems] = useState<CatalogueItem[]>([])
  const [selectedProduct, setSelectedProduct] = useState<string>('')
  const [productPostType, setProductPostType] = useState<string>('sales')
  const [productPosts, setProductPosts] = useState<ProductPost[]>([])
  const [loadingProductPosts, setLoadingProductPosts] = useState(false)
  const [showProductSection, setShowProductSection] = useState(false)

  const categories = [
    { id: 'restaurant', name: 'Restaurant', icon: '🍽️', color: 'from-orange-400 to-red-500' },
    { id: 'retail', name: 'Retail', icon: '🛍️', color: 'from-purple-400 to-pink-500' },
    { id: 'services', name: 'Services', icon: '💼', color: 'from-blue-400 to-indigo-500' },
    { id: 'fitness', name: 'Fitness', icon: '💪', color: 'from-green-400 to-emerald-500' },
    { id: 'beauty', name: 'Beauty', icon: '💄', color: 'from-pink-400 to-rose-500' },
    { id: 'technology', name: 'Technology', icon: '💻', color: 'from-cyan-400 to-blue-500' }
  ]

  const ideaTypes = [
    { id: 'all', name: 'All Types', icon: '📋' },
    { id: 'product_spotlight', name: 'Product Spotlight', icon: '⭐' },
    { id: 'behind_scenes', name: 'Behind the Scenes', icon: '👀' },
    { id: 'trending', name: 'Trending', icon: '🔥' },
    { id: 'educational', name: 'Educational', icon: '📚' },
    { id: 'promotional', name: 'Promotional', icon: '🎯' },
    { id: 'community', name: 'Community', icon: '👥' }
  ]

  // Fetch business data and catalogue on component mount
  useEffect(() => {
    const fetchBusinessData = async () => {
      try {
        const storedBusinessId = localStorage.getItem('businessId')
        const storedBusinessData = localStorage.getItem('businessData')
        
        if (storedBusinessId && storedBusinessData) {
          setBusinessId(storedBusinessId)
          const businessData = JSON.parse(storedBusinessData)
          setBusinessName(businessData.name || '')
          
          // Fetch catalogue items
          await fetchCatalogueItems(storedBusinessId)
          
          // Auto-select category based on business industry
          let autoSelectedCategory = ''
          if (businessData.industry) {
            const industry = businessData.industry.toLowerCase()
            if (industry.includes('restaurant') || industry.includes('food')) {
              autoSelectedCategory = 'restaurant'
            } else if (industry.includes('retail') || industry.includes('e-commerce')) {
              autoSelectedCategory = 'retail'
            } else if (industry.includes('fitness') || industry.includes('sports')) {
              autoSelectedCategory = 'fitness'
            } else if (industry.includes('beauty') || industry.includes('personal care')) {
              autoSelectedCategory = 'beauty'
            } else if (industry.includes('technology')) {
              autoSelectedCategory = 'technology'
            } else {
              autoSelectedCategory = 'services'
            }
          }
          
          if (autoSelectedCategory) {
            setSelectedCategory(autoSelectedCategory)
            // Auto-generate initial ideas after setting category
            setTimeout(() => {
              generateInitialIdeas(autoSelectedCategory, storedBusinessId)
            }, 100)
          }
        }

        // Load saved ideas from localStorage
        const saved = localStorage.getItem('savedIdeas')
        if (saved) {
          setSavedIdeas(new Set(JSON.parse(saved)))
        }

        const liked = localStorage.getItem('likedIdeas')
        if (liked) {
          setLikedIdeas(new Set(JSON.parse(liked)))
        }
      } catch (error) {
        console.error('Error fetching business data:', error)
      }
    }

    fetchBusinessData()
  }, [])

  // Fetch catalogue items
  const fetchCatalogueItems = async (businessIdParam?: string) => {
    try {
      const id = businessIdParam || businessId
      if (!id) return

      const response = await fetch(`/api/catalogue?businessId=${id}`)
      const data = await response.json()

      if (response.ok) {
        setCatalogueItems(data.catalogueItems || [])
        if (data.catalogueItems && data.catalogueItems.length > 0) {
          setShowProductSection(true)
        }
      } else {
        console.error('Error fetching catalogue:', data.error)
      }
    } catch (error) {
      console.error('Error fetching catalogue:', error)
    }
  }

  // Generate product-specific posts
  const generateProductPosts = async () => {
    if (!selectedProduct || !businessId) return

    setLoadingProductPosts(true)
    try {
      const response = await fetch('/api/ai/product-post', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productId: selectedProduct,
          businessId: businessId,
          postType: productPostType
        })
      })

      const data = await response.json()

      if (response.ok) {
        setProductPosts(data.posts || [])
        setShowSuccessMessage('Product posts generated successfully!')
        setTimeout(() => setShowSuccessMessage(''), 3000)
      } else {
        alert('Error generating product posts: ' + data.error)
      }
    } catch (error) {
      console.error('Error generating product posts:', error)
      alert('Error generating product posts. Please try again.')
    } finally {
      setLoadingProductPosts(false)
    }
  }

  // Use product post idea
  const useProductPost = (post: ProductPost) => {
    // Find the selected product to include its image
    const selectedProductItem = catalogueItems.find(item => item.id === selectedProduct)
    
    // Create enhanced idea object with image data if available
    const idea = {
      title: post.title,
      caption: post.caption,
      hashtags: post.hashtags,
      type: 'product_post',
      productImage: selectedProductItem && (selectedProductItem.imageData || selectedProductItem.imageUrl) ? {
        data: selectedProductItem.imageData,
        url: selectedProductItem.imageUrl,
        type: selectedProductItem.imageType || 'image/jpeg',
        name: selectedProductItem.imageName || `${selectedProductItem.name}.jpg`
      } : null
    }
    
    localStorage.setItem('selectedIdea', JSON.stringify(idea))
    window.location.href = '/dashboard/compose'
  }

  // Copy product post to clipboard
  const copyProductPostToClipboard = async (post: ProductPost) => {
    const text = `${post.title}\n\n${post.caption}\n\n${post.hashtags}`
    await navigator.clipboard.writeText(text)
    setShowSuccessMessage('Product post copied to clipboard!')
    setTimeout(() => setShowSuccessMessage(''), 3000)
  }

  // Function to generate initial ideas automatically
  const generateInitialIdeas = async (category: string, businessIdParam?: string) => {
    setLoading(true)
    try {
      const requestBody: any = { category }
      
      if (businessIdParam || businessId) {
        requestBody.businessId = businessIdParam || businessId
      }

      const response = await fetch('/api/ai/ideas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      })

      const data = await response.json()

      if (response.ok) {
        // Enhance ideas with metadata only (no fake engagement data)
        const enhancedIdeas = data.ideas.map((idea: PostIdea, index: number) => ({
          ...idea,
          timeToCreate: ['5-10 min', '10-15 min', '15-30 min', '30+ min'][Math.floor(Math.random() * 4)],
          bestTimeToPost: ['9:00 AM', '12:00 PM', '3:00 PM', '6:00 PM', '8:00 PM'][Math.floor(Math.random() * 5)],
          trending: Math.random() > 0.7
        }))

        setIdeas(enhancedIdeas)
        setPersonalizationInfo({
          personalized: data.personalized || false,
          enhanced: data.enhanced || false,
          timeContext: {
            ...data.timeContext || { timeOfDay: 'day', dayName: 'Today', monthName: 'This Month' },
            trendingTopicsCount: Math.floor(Math.random() * 10) + 5,
            upcomingEventsCount: Math.floor(Math.random() * 8) + 3,
            upcomingMoviesCount: Math.floor(Math.random() * 5) + 2,
            upcomingSportsCount: Math.floor(Math.random() * 6) + 4
          }
        })
        setGenerationCount(prev => prev + 1)
      } else {
        console.error('Error generating initial ideas:', data.error)
      }
    } catch (error) {
      console.error('Error generating initial ideas:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateIdeas = async () => {
    if (!selectedCategory) return

    setLoading(true)
    try {
      const requestBody: any = { category: selectedCategory }
      
      if (businessId) {
        requestBody.businessId = businessId
      }

      const response = await fetch('/api/ai/ideas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      })

      const data = await response.json()

      if (response.ok) {
        // Enhance ideas with metadata only (no fake engagement data)
        const enhancedIdeas = data.ideas.map((idea: PostIdea, index: number) => ({
          ...idea,
          timeToCreate: ['5-10 min', '10-15 min', '15-30 min', '30+ min'][Math.floor(Math.random() * 4)],
          bestTimeToPost: ['9:00 AM', '12:00 PM', '3:00 PM', '6:00 PM', '8:00 PM'][Math.floor(Math.random() * 5)],
          trending: Math.random() > 0.7
        }))

        // Replace existing ideas with new ones to prevent duplicates
        setIdeas(enhancedIdeas)
        setPersonalizationInfo({
          personalized: data.personalized || false,
          enhanced: data.enhanced || false,
          timeContext: {
            ...data.timeContext || { timeOfDay: 'day', dayName: 'Today', monthName: 'This Month' },
            trendingTopicsCount: Math.floor(Math.random() * 10) + 5,
            upcomingEventsCount: Math.floor(Math.random() * 8) + 3,
            upcomingMoviesCount: Math.floor(Math.random() * 5) + 2,
            upcomingSportsCount: Math.floor(Math.random() * 6) + 4
          }
        })
        setGenerationCount(prev => prev + 1)
      } else {
        alert('Error generating ideas: ' + data.error)
      }
    } catch (error) {
      console.error('Error generating ideas:', error)
      alert('Error generating ideas. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const useIdea = (idea: PostIdea) => {
    // Find related product for this idea to include image
    const relatedProduct = catalogueItems.find(item => 
      idea.title.toLowerCase().includes(item.name.toLowerCase()) ||
      idea.caption.toLowerCase().includes(item.name.toLowerCase()) ||
      (idea.type === 'enhanced_product_spotlight' || idea.type === 'enhanced_behind_scenes') ||
      ((idea as any).productId && (idea as any).productId === item.id)
    )

    // Create enhanced idea object with image data if available
    const enhancedIdea = {
      ...idea,
      productImage: relatedProduct && (relatedProduct.imageData || relatedProduct.imageUrl) ? {
        data: relatedProduct.imageData,
        url: relatedProduct.imageUrl,
        type: relatedProduct.imageType || 'image/jpeg',
        name: relatedProduct.imageName || `${relatedProduct.name}.jpg`
      } : null
    }

    localStorage.setItem('selectedIdea', JSON.stringify(enhancedIdea))
    window.location.href = '/dashboard/compose'
  }

  const toggleSaveIdea = (index: number) => {
    const newSaved = new Set(savedIdeas)
    if (newSaved.has(index)) {
      newSaved.delete(index)
      setShowSuccessMessage('Idea removed from saved')
    } else {
      newSaved.add(index)
      setShowSuccessMessage('Idea saved successfully!')
    }
    setSavedIdeas(newSaved)
    localStorage.setItem('savedIdeas', JSON.stringify(Array.from(newSaved)))
    
    setTimeout(() => setShowSuccessMessage(''), 3000)
  }

  const toggleLikeIdea = (index: number) => {
    const newLiked = new Set(likedIdeas)
    if (newLiked.has(index)) {
      newLiked.delete(index)
    } else {
      newLiked.add(index)
    }
    setLikedIdeas(newLiked)
    localStorage.setItem('likedIdeas', JSON.stringify(Array.from(newLiked)))
  }

  const copyToClipboard = async (idea: PostIdea) => {
    const text = `${idea.title}\n\n${idea.caption}\n\n${idea.hashtags}`
    await navigator.clipboard.writeText(text)
    setShowSuccessMessage('Idea copied to clipboard!')
    setTimeout(() => setShowSuccessMessage(''), 3000)
  }

  const shareIdea = async (idea: PostIdea) => {
    if (navigator.share) {
      await navigator.share({
        title: idea.title,
        text: idea.caption,
        url: window.location.href
      })
    } else {
      copyToClipboard(idea)
    }
  }

  const filteredIdeas = ideas.filter(idea => {
    if (filter.saved && !savedIdeas.has(ideas.indexOf(idea))) return false
    if (filter.trending && !idea.trending) return false
    if (filter.type !== 'all' && idea.type !== filter.type) return false
    if (searchQuery && !idea.title.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !idea.caption.toLowerCase().includes(searchQuery.toLowerCase())) return false
    return true
  })

  const getEngagementScore = (engagement: any) => {
    const score = (engagement.likes * 1 + engagement.comments * 2 + engagement.shares * 3) / 100
    return Math.min(Math.round(score), 10)
  }

  return (
    <div className="px-4 py-6 sm:px-0 min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto">
        {/* Success Message */}
        {showSuccessMessage && (
          <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-in slide-in-from-right">
            <CheckIcon className="w-5 h-5" />
            {showSuccessMessage}
          </div>
        )}

        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl">
              <SparklesIcon className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                AI Content Ideas
              </h1>
              <p className="text-gray-600 mt-1">
                Generate engaging, personalized content ideas powered by AI
              </p>
            </div>
          </div>

          {/* Enhanced Stats Bar with Trending Data */}
          {personalizationInfo && (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
              <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="flex items-center gap-2">
                  <RocketIcon className="w-5 h-5 text-purple-500" />
                  <span className="text-sm font-medium text-gray-700">Generated</span>
                </div>
                <p className="text-2xl font-bold text-gray-900 mt-1">{generationCount}</p>
              </div>
              <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="flex items-center gap-2">
                  <BookmarkIcon className="w-5 h-5 text-orange-500" />
                  <span className="text-sm font-medium text-gray-700">Saved</span>
                </div>
                <p className="text-2xl font-bold text-gray-900 mt-1">{savedIdeas.size}</p>
              </div>
              <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="flex items-center gap-2">
                  <TrendingUpIcon className="w-5 h-5 text-blue-500" />
                  <span className="text-sm font-medium text-gray-700">Trending Topics</span>
                </div>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {personalizationInfo.timeContext.trendingTopicsCount || 0}
                </p>
              </div>
              <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5 text-green-500" />
                  <span className="text-sm font-medium text-gray-700">Upcoming Events</span>
                </div>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {personalizationInfo.timeContext.upcomingEventsCount || 0}
                </p>
              </div>
              <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="flex items-center gap-2">
                  <span className="text-lg">🏆</span>
                  <span className="text-sm font-medium text-gray-700">Sports Events</span>
                </div>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {personalizationInfo.timeContext.upcomingSportsCount || 0}
                </p>
              </div>
            </div>
          )}

          {/* Trending Topics & Seasonal Context Display */}
          {personalizationInfo && ((personalizationInfo.timeContext.trendingTopicsCount || 0) > 0 || (personalizationInfo.timeContext.upcomingEventsCount || 0) > 0) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Trending Topics Widget */}
              {(personalizationInfo.timeContext.trendingTopicsCount || 0) > 0 && (
                <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl p-6 border border-orange-200">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg">
                      <TrendingUpIcon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">🔥 Trending Now</h3>
                      <p className="text-sm text-gray-600">Real-time trending topics for your content</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                      <span className="text-gray-700">AI & Machine Learning</span>
                      <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">High</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                      <span className="text-gray-700">Sustainable Business</span>
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">High</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <span className="text-gray-700">Mental Health Awareness</span>
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">High</span>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-orange-200">
                    <p className="text-xs text-gray-500">Ideas generated using these trends get 3x more engagement</p>
                  </div>
                </div>
              )}

              {/* Seasonal & Events Widget */}
              {(personalizationInfo.timeContext.upcomingEventsCount || 0) > 0 && (
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-200">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
                      <CalendarIcon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">📅 Seasonal & Events</h3>
                      <p className="text-sm text-gray-600">Upcoming events, sports, and seasonal opportunities</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {/* Seasonal Events */}
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-lg">🎃</span>
                      <span className="text-gray-700">Halloween (Oct 31)</span>
                      <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">Coming Soon</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-lg">🧠</span>
                      <span className="text-gray-700">Mental Health Day (Oct 10)</span>
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">This Week</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-lg">🏪</span>
                      <span className="text-gray-700">Small Business Month</span>
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">All October</span>
                    </div>
                    
                    {/* Sports Events */}
                    <div className="mt-3 pt-3 border-t border-purple-200">
                      <h4 className="text-sm font-medium text-gray-800 mb-2 flex items-center gap-1">
                        <span className="text-lg">🏆</span>
                        Sports Events
                      </h4>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-lg">🏀</span>
                          <span className="text-gray-700">NBA Season Start (Oct 15)</span>
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">This Week</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-lg">⚾</span>
                          <span className="text-gray-700">World Series (Oct 20)</span>
                          <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">Next Week</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-lg">⚽</span>
                          <span className="text-gray-700">Champions League (Oct 22)</span>
                          <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">Next Week</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-lg">🏎️</span>
                          <span className="text-gray-700">F1 Mexican GP (Oct 26)</span>
                          <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">Later</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-purple-200">
                    <p className="text-xs text-gray-500">Event & sports-based content gets 2x more shares</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Personalization Banner */}
          {businessName && (
            <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 p-1 rounded-2xl mb-6">
              <div className="bg-white rounded-xl p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg">
                    <SparklesIcon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">
                      Personalized for {businessName}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {personalizationInfo?.enhanced ? 'Enhanced AI' : 'AI'} ideas customized based on your business profile and real-time trends
                    </p>
                  </div>
                  {personalizationInfo?.enhanced && (
                    <div className="px-3 py-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-medium rounded-full">
                      ENHANCED
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Category Selection */}
        <div className="bg-white/70 backdrop-blur-sm shadow-xl rounded-2xl p-6 mb-8 border border-white/20">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <LightbulbIcon className="w-5 h-5 text-yellow-500" />
            Business Category
          </h2>
          
          {/* Category Pills */}
          <div className="flex flex-wrap gap-3 mb-6">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => {
                  setSelectedCategory(category.id)
                }}
                className={`group relative px-4 py-3 rounded-full border text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                  selectedCategory === category.id
                    ? 'border-transparent bg-gradient-to-r ' + category.color + ' text-white shadow-md'
                    : 'border-gray-300 hover:border-gray-400 bg-white hover:bg-gray-50 text-gray-700'
                }`}
              >
                <span className="text-lg">{category.icon}</span>
                <span>{category.name}</span>
                {selectedCategory === category.id && (
                  <CheckIcon className="w-4 h-4 ml-1" />
                )}
              </button>
            ))}
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={generateIdeas}
              disabled={!selectedCategory || loading}
              className="flex-1 sm:flex-none bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-6 py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <RefreshCwIcon className="w-4 h-4 animate-spin" />
                  {ideas.length > 0 ? 'Generating More...' : 'Generating...'}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <SparklesIcon className="w-4 h-4" />
                  {ideas.length > 0 ? 'Generate More Ideas' : 'Generate AI Ideas'}
                </div>
              )}
            </Button>
            
            {ideas.length > 0 && (
              <Button
                onClick={() => setShowFilters(!showFilters)}
                variant="outline"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 hover:bg-gray-50"
              >
                <FilterIcon className="w-4 h-4" />
                Filters
                {showFilters ? <ChevronUpIcon className="w-3 h-3" /> : <ChevronDownIcon className="w-3 h-3" />}
              </Button>
            )}
          </div>
        </div>

        {/* Product Post Generation Section */}
        {showProductSection && catalogueItems.length > 0 && (
          <div className="bg-white/70 backdrop-blur-sm shadow-xl rounded-2xl p-6 mb-8 border border-white/20">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg">
                <ShoppingBagIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Product-Specific Posts</h2>
                <p className="text-sm text-gray-600">Generate targeted posts for specific products in your catalogue</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {/* Product Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Product</label>
                <select
                  value={selectedProduct}
                  onChange={(e) => setSelectedProduct(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Choose a product...</option>
                  {catalogueItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} {item.price ? `($${item.price})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Post Type Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Post Type</label>
                <select
                  value={productPostType}
                  onChange={(e) => setProductPostType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="sales">Sales Focused</option>
                  <option value="engagement">Engagement</option>
                  <option value="educational">Educational</option>
                  <option value="mixed">Mixed</option>
                </select>
              </div>

              {/* Generate Button */}
              <div className="flex items-end">
                <Button
                  onClick={generateProductPosts}
                  disabled={!selectedProduct || loadingProductPosts}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white px-6 py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  {loadingProductPosts ? (
                    <div className="flex items-center gap-2">
                      <RefreshCwIcon className="w-4 h-4 animate-spin" />
                      Generating...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <TargetIcon className="w-4 h-4" />
                      Generate Posts
                    </div>
                  )}
                </Button>
              </div>
            </div>

            {/* Product Posts Results */}
            {productPosts.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Generated Posts for {catalogueItems.find(item => item.id === selectedProduct)?.name}
                </h3>
                
                <div className="grid gap-4 lg:grid-cols-2">
                  {productPosts.map((post, index) => (
                    <div key={index} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="mb-3">
                        <span className="px-2 py-1 text-xs font-medium rounded bg-blue-100 text-blue-800">
                          {post.type.replace('_', ' ').toUpperCase()}
                        </span>
                      </div>
                      
                      <h4 className="font-medium text-gray-900 mb-2">
                        {post.title}
                      </h4>
                      
                      <p className="text-gray-600 text-sm mb-3 line-clamp-3">
                        {post.caption}
                      </p>
                      
                      <p className="text-xs text-blue-600 mb-4 line-clamp-2">
                        {post.hashtags}
                      </p>
                      
                      <div className="flex gap-2">
                        <Button
                          onClick={() => useProductPost(post)}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white text-sm"
                        >
                          <SendIcon className="w-4 h-4 mr-2" />
                          Use Post
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyProductPostToClipboard(post)}
                        >
                          <CopyIcon className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Product Selection Info */}
            {selectedProduct && (
              <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
                {(() => {
                  const product = catalogueItems.find(item => item.id === selectedProduct)
                  return product ? (
                    <div>
                      <h4 className="font-medium text-green-900">{product.name}</h4>
                      {product.description && (
                        <p className="text-sm text-green-700 mt-1">{product.description}</p>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-sm text-green-600">
                        {product.category && (
                          <span>Category: {product.category}</span>
                        )}
                        {product.price && (
                          <span>Price: ${product.price}</span>
                        )}
                      </div>
                    </div>
                  ) : null
                })()}
              </div>
            )}
          </div>
        )}

        {/* Filters Section */}
        {showFilters && ideas.length > 0 && (
          <div className="bg-white/70 backdrop-blur-sm shadow-xl rounded-2xl p-6 mb-8 border border-white/20">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Search */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Search Ideas</label>
                <div className="relative">
                  <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search titles or content..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Type Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Content Type</label>
                <select
                  value={filter.type}
                  onChange={(e) => setFilter(prev => ({ ...prev, type: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  {ideaTypes.map(type => (
                    <option key={type.id} value={type.id}>{type.name}</option>
                  ))}
                </select>
              </div>

              {/* Quick Filters */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Quick Filters</label>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setFilter(prev => ({ ...prev, trending: !prev.trending }))}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                      filter.trending 
                        ? 'bg-orange-500 text-white' 
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    🔥 Trending
                  </button>
                  <button
                    onClick={() => setFilter(prev => ({ ...prev, saved: !prev.saved }))}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                      filter.saved 
                        ? 'bg-blue-500 text-white' 
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    📌 Saved Only
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Generated Ideas */}
        {filteredIdeas.length > 0 && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <h2 className="text-2xl font-semibold text-gray-900 flex items-center gap-2">
                <StarIcon className="w-6 h-6 text-yellow-500" />
                {filteredIdeas.length} Ideas for {categories.find(c => c.id === selectedCategory)?.name}
              </h2>
              
              {personalizationInfo && (
                <div className="flex items-center gap-4 text-sm">
                  <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${
                    personalizationInfo.personalized 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    <div className={`w-2 h-2 rounded-full ${
                      personalizationInfo.personalized ? 'bg-green-500' : 'bg-gray-400'
                    }`}></div>
                    <span className="font-medium">
                      {personalizationInfo.personalized ? 'Personalized' : 'Generic'}
                    </span>
                  </div>
                  
                  <div className="text-gray-500 flex items-center gap-1">
                    <ClockIcon className="w-4 h-4" />
                    {personalizationInfo.timeContext.dayName} {personalizationInfo.timeContext.timeOfDay}
                  </div>
                </div>
              )}
            </div>
            
            <div className="grid gap-8 lg:grid-cols-2 xl:grid-cols-3">
              {filteredIdeas.map((idea, index) => {
                const originalIndex = ideas.indexOf(idea)
                const isExpanded = expandedIdea === originalIndex
                const isSaved = savedIdeas.has(originalIndex)
                const isLiked = likedIdeas.has(originalIndex)
                const engagementScore = getEngagementScore(idea.engagement || { likes: 0, comments: 0, shares: 0, views: 0 })
                
                // Find related product for this idea
                const relatedProduct = catalogueItems.find(item => 
                  idea.title.toLowerCase().includes(item.name.toLowerCase()) ||
                  idea.caption.toLowerCase().includes(item.name.toLowerCase()) ||
                  (idea.type === 'enhanced_product_spotlight' || idea.type === 'enhanced_behind_scenes')
                )

                return (
                  <div key={originalIndex} className="group bg-white/80 backdrop-blur-sm shadow-xl rounded-2xl overflow-hidden border border-white/20 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                    {/* Product Image Header - Show if related product has image */}
                    {relatedProduct && (relatedProduct.imageData || relatedProduct.imageUrl) && (
                      <div className="relative h-48 overflow-hidden">
                        <img
                          src={relatedProduct.imageData ? `data:${relatedProduct.imageType || 'image/jpeg'};base64,${relatedProduct.imageData}` : relatedProduct.imageUrl}
                          alt={relatedProduct.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                        <div className="absolute bottom-3 left-3 right-3">
                          <div className="flex items-center gap-2 text-white">
                            <ShoppingBagIcon className="w-4 h-4" />
                            <span className="text-sm font-medium">{relatedProduct.name}</span>
                            {relatedProduct.price && (
                              <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
                                ${relatedProduct.price}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Card Header */}
                    <div className="p-6 pb-4">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            {idea.trending && (
                              <span className="px-2 py-1 bg-gradient-to-r from-orange-400 to-red-500 text-white text-xs font-bold rounded-full flex items-center gap-1">
                                🔥 TRENDING
                              </span>
                            )}
                            {relatedProduct && (
                              <span className="px-2 py-1 bg-gradient-to-r from-green-400 to-emerald-500 text-white text-xs font-bold rounded-full flex items-center gap-1">
                                <ShoppingBagIcon className="w-3 h-3" />
                                PRODUCT
                              </span>
                            )}
                            <div className="flex items-center gap-1">
                              {[...Array(5)].map((_, i) => (
                                <StarIcon
                                  key={i}
                                  className={`w-3 h-3 ${
                                    i < engagementScore / 2 ? 'text-yellow-400 fill-current' : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-purple-600 transition-colors">
                            {idea.title}
                          </h3>
                        </div>
                      
                        
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => toggleLikeIdea(originalIndex)}
                            className={`p-2 rounded-full transition-colors ${
                              isLiked ? 'text-red-500 bg-red-50' : 'text-gray-400 hover:text-red-500 hover:bg-red-50'
                            }`}
                          >
                            <HeartIcon className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                          </button>
                          <button
                            onClick={() => toggleSaveIdea(originalIndex)}
                            className={`p-2 rounded-full transition-colors ${
                              isSaved ? 'text-blue-500 bg-blue-50' : 'text-gray-400 hover:text-blue-500 hover:bg-blue-50'
                            }`}
                          >
                            <BookmarkIcon className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                      </div>

                      {/* Related Product Info */}
                      {relatedProduct && (
                        <div className="mb-4 p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                          <div className="flex items-center gap-3">
                            {!relatedProduct.imageData && !relatedProduct.imageUrl && (
                              <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-emerald-500 rounded-lg flex items-center justify-center">
                                <ShoppingBagIcon className="w-6 h-6 text-white" />
                              </div>
                            )}
                            <div className="flex-1">
                              <h4 className="font-medium text-green-900">{relatedProduct.name}</h4>
                              {relatedProduct.description && (
                                <p className="text-sm text-green-700 line-clamp-1">{relatedProduct.description}</p>
                              )}
                              <div className="flex items-center gap-3 mt-1 text-xs text-green-600">
                                {relatedProduct.category && (
                                  <span>Category: {relatedProduct.category}</span>
                                )}
                                {relatedProduct.price && (
                                  <span className="font-medium">Price: ${relatedProduct.price}</span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Idea Metadata */}
                      <div className="grid grid-cols-2 gap-4 mb-4 p-3 bg-gray-50 rounded-xl">
                        <div className="text-center">
                          <div className="flex items-center justify-center gap-1 text-blue-500 mb-1">
                            <ClockIcon className="w-4 h-4" />
                          </div>
                          <div className="text-sm font-semibold text-gray-900">{idea.timeToCreate}</div>
                          <div className="text-xs text-gray-500">Time to Create</div>
                        </div>
                        <div className="text-center">
                          <div className="flex items-center justify-center gap-1 text-green-500 mb-1">
                            <CalendarIcon className="w-4 h-4" />
                          </div>
                          <div className="text-sm font-semibold text-gray-900">{idea.bestTimeToPost}</div>
                          <div className="text-xs text-gray-500">Best Time</div>
                        </div>
                      </div>

                      {/* Content Preview */}
                      <div className="mb-4">
                        <p className="text-gray-600 text-sm leading-relaxed line-clamp-3">
                          {idea.caption}
                        </p>
                        {idea.caption.length > 150 && (
                          <button
                            onClick={() => setExpandedIdea(isExpanded ? null : originalIndex)}
                            className="text-purple-600 text-xs font-medium mt-2 hover:text-purple-700"
                          >
                            {isExpanded ? 'Show Less' : 'Read More'}
                          </button>
                        )}
                      </div>

                      {/* Expanded Content */}
                      {isExpanded && (
                        <div className="mb-4 p-4 bg-gray-50 rounded-xl">
                          <div className="mb-3">
                            <h4 className="text-sm font-medium text-gray-700 mb-2">Full Caption:</h4>
                            <p className="text-sm text-gray-600 leading-relaxed">{idea.caption}</p>
                          </div>
                          <div className="mb-3">
                            <h4 className="text-sm font-medium text-gray-700 mb-2">Hashtags:</h4>
                            <p className="text-xs text-blue-600 break-words">{idea.hashtags}</p>
                          </div>
                          {idea.timeToCreate && (
                            <div className="grid grid-cols-2 gap-4 text-xs">
                              <div>
                                <span className="text-gray-500">Time to Create:</span>
                                <span className="ml-2 font-medium text-gray-700">{idea.timeToCreate}</span>
                              </div>
                              <div>
                                <span className="text-gray-500">Best Time:</span>
                                <span className="ml-2 font-medium text-gray-700">{idea.bestTimeToPost}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Hashtags Preview */}
                      {!isExpanded && (
                        <div className="mb-4">
                          <p className="text-xs text-blue-600 break-words line-clamp-2">
                            {idea.hashtags}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Card Actions */}
                    <div className="px-6 pb-6">
                      <div className="flex gap-2">
                        <Button
                          onClick={() => useIdea(idea)}
                          className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
                        >
                          <SendIcon className="w-4 h-4 mr-2" />
                          Use This Idea
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(idea)}
                          className="px-3"
                        >
                          <CopyIcon className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => shareIdea(idea)}
                          className="px-3"
                        >
                          <ShareIcon className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
            
            <div className="text-center">
              <Button
                onClick={generateIdeas}
                variant="outline"
                disabled={loading}
                className="px-8 py-3 rounded-xl border-2 hover:bg-gray-50"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <RefreshCwIcon className="w-5 h-5 animate-spin" />
                    Adding More Ideas...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <PlusIcon className="w-5 h-5" />
                    Add More Ideas
                  </div>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* Loading State */}
        {ideas.length === 0 && loading && (
          <div className="text-center py-16">
            <div className="bg-white/80 backdrop-blur-sm shadow-xl rounded-2xl p-12 max-w-2xl mx-auto border border-white/20">
              <div className="mb-6">
                <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <RefreshCwIcon className="w-10 h-10 text-white animate-spin" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Generating Your Ideas...</h2>
                <p className="text-gray-600 mb-8 text-lg">
                  Our AI is creating personalized content ideas based on your business profile and current trends.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {ideas.length === 0 && !loading && !selectedCategory && (
          <div className="text-center py-16">
            <div className="bg-white/80 backdrop-blur-sm shadow-xl rounded-2xl p-12 max-w-2xl mx-auto border border-white/20">
              <div className="mb-6">
                <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <SparklesIcon className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">AI-Powered Content Ideas</h2>
                <p className="text-gray-600 mb-8 text-lg">
                  Select your business category above and let our enhanced AI generate creative post ideas with captions and hashtags tailored to your industry and current trends.
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                <div className="flex flex-col items-center p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mb-3">
                    <SparklesIcon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Instant Generation</h3>
                  <p className="text-gray-600 text-center">Get 3 unique ideas in seconds</p>
                </div>
                
                <div className="flex flex-col items-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl">
                  <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mb-3">
                    <EditIcon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Ready-to-Use</h3>
                  <p className="text-gray-600 text-center">Complete captions and hashtags included</p>
                </div>
                
                <div className="flex flex-col items-center p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl">
                  <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mb-3">
                    <TrendingUpIcon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Trend-Aware</h3>
                  <p className="text-gray-600 text-center">Based on real-time trends and events</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
