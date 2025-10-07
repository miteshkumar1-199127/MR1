'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button'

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

interface PostsSliderProps {
  posts: Post[]
  autoPlay?: boolean
  autoPlayInterval?: number
  showThumbnails?: boolean
  className?: string
}

export default function PostsSlider({ 
  posts, 
  autoPlay = true, 
  autoPlayInterval = 5000,
  showThumbnails = false,
  className = ""
}: PostsSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(autoPlay)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [touchStart, setTouchStart] = useState<number | null>(null)
  const [touchEnd, setTouchEnd] = useState<number | null>(null)
  const [isHovered, setIsHovered] = useState(false)
  const [imageLoadErrors, setImageLoadErrors] = useState<Set<string>>(new Set())
  const [progress, setProgress] = useState(0)
  
  const sliderRef = useRef<HTMLDivElement>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Minimum swipe distance
  const minSwipeDistance = 50

  // Auto-slide functionality with progress
  useEffect(() => {
    if (!isAutoPlaying || posts.length <= 1 || isHovered) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current)
        progressIntervalRef.current = null
      }
      return
    }

    // Reset progress
    setProgress(0)
    
    // Progress animation
    progressIntervalRef.current = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          return 0
        }
        return prev + (100 / (autoPlayInterval / 100))
      })
    }, 100)

    // Auto advance
    intervalRef.current = setInterval(() => {
      nextSlide()
    }, autoPlayInterval)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current)
    }
  }, [isAutoPlaying, posts.length, currentIndex, isHovered, autoPlayInterval])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!sliderRef.current?.contains(document.activeElement)) return
      
      switch (event.key) {
        case 'ArrowLeft':
          event.preventDefault()
          prevSlide()
          break
        case 'ArrowRight':
          event.preventDefault()
          nextSlide()
          break
        case ' ':
          event.preventDefault()
          toggleAutoPlay()
          break
        case 'Home':
          event.preventDefault()
          goToSlide(0)
          break
        case 'End':
          event.preventDefault()
          goToSlide(posts.length - 1)
          break
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [posts.length])

  const formatNumber = useCallback((num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
    return num.toString()
  }, [])

  const formatTimeAgo = useCallback((dateString: string) => {
    const now = new Date()
    const publishedDate = new Date(dateString)
    const diffInHours = Math.floor((now.getTime() - publishedDate.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return 'Just now'
    if (diffInHours < 24) return `${diffInHours}h ago`
    const diffInDays = Math.floor(diffInHours / 24)
    if (diffInDays < 7) return `${diffInDays}d ago`
    return publishedDate.toLocaleDateString()
  }, [])

  const getPlatformColor = useCallback((platform: string) => {
    const colors = {
      instagram: 'bg-gradient-to-r from-pink-500 to-purple-600 text-white',
      facebook: 'bg-gradient-to-r from-blue-600 to-blue-700 text-white',
      whatsapp: 'bg-gradient-to-r from-green-500 to-green-600 text-white'
    }
    return colors[platform as keyof typeof colors] || 'bg-gray-100 text-gray-800'
  }, [])

  const getPlatformIcon = useCallback((platform: string) => {
    switch (platform.toLowerCase()) {
      case 'instagram':
        return <img src="/instagram-logo.webp" alt="Instagram" className="w-3 h-3" />
      case 'facebook':
        return <img src="/fb-logo.png" alt="Facebook" className="w-3 h-3" />
      case 'whatsapp':
        return <img src="/whatsapp-logo.webp" alt="WhatsApp" className="w-3 h-3" />
      default:
        return null
    }
  }, [])

  const nextSlide = useCallback(() => {
    if (isTransitioning) return
    setIsTransitioning(true)
    setProgress(0)
    setCurrentIndex((prevIndex) => 
      prevIndex === posts.length - 1 ? 0 : prevIndex + 1
    )
    setTimeout(() => setIsTransitioning(false), 300)
  }, [posts.length, isTransitioning])

  const prevSlide = useCallback(() => {
    if (isTransitioning) return
    setIsTransitioning(true)
    setProgress(0)
    setCurrentIndex((prevIndex) => 
      prevIndex === 0 ? posts.length - 1 : prevIndex - 1
    )
    setTimeout(() => setIsTransitioning(false), 300)
  }, [posts.length, isTransitioning])

  const goToSlide = useCallback((index: number) => {
    if (index === currentIndex || isTransitioning) return
    setIsTransitioning(true)
    setProgress(0)
    setCurrentIndex(index)
    setTimeout(() => setIsTransitioning(false), 300)
  }, [currentIndex, isTransitioning])

  const toggleAutoPlay = useCallback(() => {
    setIsAutoPlaying(prev => !prev)
  }, [])

  // Touch handlers
  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null)
    setTouchStart(e.targetTouches[0].clientX)
  }

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX)
  }

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return
    
    const distance = touchStart - touchEnd
    const isLeftSwipe = distance > minSwipeDistance
    const isRightSwipe = distance < -minSwipeDistance

    if (isLeftSwipe) {
      nextSlide()
    } else if (isRightSwipe) {
      prevSlide()
    }
  }

  const handleImageError = useCallback((postId: string) => {
    setImageLoadErrors(prev => new Set(Array.from(prev).concat(postId)))
  }, [])

  if (!posts || posts.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="relative">
          <div className="w-20 h-20 bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
            <svg className="w-10 h-10 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </div>
          {/* Floating elements */}
          <div className="absolute -top-2 -right-2 w-4 h-4 bg-purple-400 rounded-full animate-bounce"></div>
          <div className="absolute -bottom-1 -left-1 w-3 h-3 bg-pink-400 rounded-full animate-bounce" style={{animationDelay: '0.5s'}}></div>
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-3">No Published Posts Yet</h3>
        <p className="text-gray-500 mb-6 max-w-md mx-auto">Create and publish your first post to see it featured here in this beautiful slider!</p>
        <Button className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Create Your First Post
        </Button>
      </div>
    )
  }

  return (
    <div className={`relative ${className}`}>
      {/* Main Slider Container */}
      <div 
        ref={sliderRef}
        className="relative overflow-hidden rounded-2xl bg-white shadow-2xl border border-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        tabIndex={0}
        role="region"
        aria-label="Published posts slider"
        aria-live="polite"
      >
        {/* Progress Bar */}
        {isAutoPlaying && posts.length > 1 && (
          <div className="absolute top-0 left-0 right-0 h-1 bg-gray-200 z-20">
            <div 
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-100 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        {/* Posts Container */}
        <div 
          className="flex transition-all duration-500 ease-out"
          style={{ 
            transform: `translateX(-${currentIndex * 100}%)`,
            filter: isTransitioning ? 'blur(1px)' : 'none'
          }}
        >
          {posts.map((post, index) => (
            <div 
              key={post.id} 
              className="w-full flex-shrink-0 px-16 py-6"
              aria-hidden={index !== currentIndex}
            >
              {/* Post Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-xs font-medium text-green-700 bg-green-50 px-2 py-0.5 rounded-full">
                      Live Post
                    </span>
                    <span className="text-xs text-gray-500">
                      {formatTimeAgo(post.publishedAt || post.createdAt)}
                    </span>
                  </div>
                  
                  <h3 className="text-lg font-bold text-gray-900 mb-3 leading-tight">
                    {post.title}
                  </h3>
                  
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {(() => {
                      try {
                        const platforms = typeof post.platforms === 'string' 
                          ? JSON.parse(post.platforms) 
                          : post.platforms
                        return Array.isArray(platforms) ? platforms.map((platform: string) => (
                          <span 
                            key={platform} 
                            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium shadow-sm ${getPlatformColor(platform)}`}
                          >
                            {getPlatformIcon(platform)}
                            {platform}
                          </span>
                        )) : []
                      } catch (error) {
                        return []
                      }
                    })()}
                  </div>
                </div>
              </div>

              {/* Post Content */}
              <div className="mb-4">
                <div className="flex gap-4">
                  {/* Product Image */}
                  {(post.productImageData || post.productImageUrl) && !imageLoadErrors.has(post.id) && (
                    <div className="flex-shrink-0">
                      <div className="relative group">
                        <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl overflow-hidden border border-gray-200 shadow-sm group-hover:shadow-md transition-all duration-300">
                          <img
                            src={
                              post.productImageData 
                                ? `data:${post.productImageType || 'image/jpeg'};base64,${post.productImageData}`
                                : post.productImageUrl
                            }
                            alt={post.productImageName || post.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            onError={() => handleImageError(post.id)}
                          />
                        </div>
                        {post.productImageName && (
                          <div className="mt-1">
                            <div className="flex items-center gap-1 px-2 py-0.5 bg-gradient-to-r from-blue-50 to-indigo-50 rounded text-xs border border-blue-200">
                              <svg className="w-3 h-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                              </svg>
                              <span className="text-blue-700 font-medium">Product</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {/* Post Text */}
                  <div className="flex-1">
                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200 shadow-sm">
                      <div className="text-gray-700 leading-relaxed text-sm">
                        {post.caption.length > 150 ? (
                          <>
                            <p className="mb-2">
                              {post.caption.substring(0, 150)}...
                            </p>
                            <button className="text-indigo-600 hover:text-indigo-700 text-xs font-medium inline-flex items-center gap-1 hover:gap-2 transition-all duration-200">
                              <span>Read more</span>
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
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
              </div>

              {/* Compact Engagement Metrics */}
              <div className="bg-gradient-to-r from-gray-50 to-white rounded-xl p-4 border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-6">
                    {/* Views */}
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-sm">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-gray-900">
                          {formatNumber(post.impressions)}
                        </div>
                        <div className="text-xs text-gray-500">Views</div>
                      </div>
                    </div>

                    {/* Likes */}
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-pink-600 rounded-lg flex items-center justify-center shadow-sm">
                        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                        </svg>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-gray-900">
                          {formatNumber(post.likes)}
                        </div>
                        <div className="text-xs text-gray-500">Likes</div>
                      </div>
                    </div>

                    {/* Comments */}
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center shadow-sm">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-gray-900">
                          {formatNumber(post.comments)}
                        </div>
                        <div className="text-xs text-gray-500">Comments</div>
                      </div>
                    </div>
                  </div>

                  {/* Engagement Rate */}
                  <div className="text-right">
                    <div className="text-lg font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                      {post.impressions > 0 ? ((post.likes + post.comments) / post.impressions * 100).toFixed(1) : '0.0'}%
                    </div>
                    <div className="text-xs text-gray-500">Engagement</div>
                    <div className="mt-1">
                      <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full transition-all duration-1000"
                          style={{ 
                            width: `${Math.min(100, post.impressions > 0 ? (post.likes + post.comments) / post.impressions * 100 * 10 : 0)}%` 
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Enhanced Navigation Arrows */}
        {posts.length > 1 && (
          <>
            <button
              onClick={prevSlide}
              disabled={isTransitioning}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-white/95 hover:bg-white rounded-full shadow-xl flex items-center justify-center transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed group"
              aria-label="Previous post"
            >
              <svg className="w-5 h-5 text-gray-600 group-hover:text-indigo-600 transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={nextSlide}
              disabled={isTransitioning}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-white/95 hover:bg-white rounded-full shadow-xl flex items-center justify-center transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed group"
              aria-label="Next post"
            >
              <svg className="w-5 h-5 text-gray-600 group-hover:text-indigo-600 transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        )}

        {/* Enhanced Auto-play Controls */}
        <div className="absolute top-6 right-6">
          <div className="flex items-center gap-3">
            <button
              onClick={toggleAutoPlay}
              className="flex items-center gap-2 px-3 py-2 bg-black/20 hover:bg-black/30 backdrop-blur-sm rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-white/50"
              aria-label={isAutoPlaying ? 'Pause slideshow' : 'Play slideshow'}
            >
              <div className={`w-2 h-2 rounded-full transition-all duration-200 ${
                isAutoPlaying ? 'bg-green-400 animate-pulse' : 'bg-gray-400'
              }`}></div>
              <span className="text-xs text-white font-medium">
                {isAutoPlaying ? 'Auto' : 'Paused'}
              </span>
              {isAutoPlaying ? (
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
                </svg>
              ) : (
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Enhanced Dots Indicator */}
      {posts.length > 1 && (
        <div className="flex justify-center mt-6 gap-3">
          {posts.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              disabled={isTransitioning}
              className={`relative transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded-full ${
                index === currentIndex 
                  ? 'w-8 h-3 bg-gradient-to-r from-indigo-500 to-purple-600' 
                  : 'w-3 h-3 bg-gray-300 hover:bg-gray-400'
              }`}
              aria-label={`Go to post ${index + 1}`}
            >
              {index === currentIndex && (
                <div className="absolute inset-0 bg-white/30 rounded-full animate-pulse"></div>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Thumbnail Navigation */}
      {showThumbnails && posts.length > 1 && (
        <div className="mt-6 flex gap-3 overflow-x-auto pb-2">
          {posts.map((post, index) => (
            <button
              key={post.id}
              onClick={() => goToSlide(index)}
              className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                index === currentIndex 
                  ? 'border-indigo-500 shadow-lg scale-105' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              {post.productImageData || post.productImageUrl ? (
                <img
                  src={
                    post.productImageData 
                      ? `data:${post.productImageType || 'image/jpeg'};base64,${post.productImageData}`
                      : post.productImageUrl
                  }
                  alt={post.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                  <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Post Counter and Info */}
      {posts.length > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <span className="font-medium">
              {currentIndex + 1} of {posts.length} posts
            </span>
            <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
            <span>Published content</span>
          </div>
          <div className="text-xs">
            Use arrow keys or swipe to navigate
          </div>
        </div>
      )}
    </div>
  )
}
