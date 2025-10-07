'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState, lazy, Suspense } from 'react'
import LoadingSpinner from '@/components/LoadingSpinner'

// Lazy load heavy components
const DemoModal = lazy(() => import('@/components/DemoModal'))

export default function Home() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [showDemoModal, setShowDemoModal] = useState(false)

  // Redirect authenticated users to dashboard
  useEffect(() => {
    if (status === 'loading') return
    if (session) {
      router.push('/dashboard')
    }
  }, [session, status, router])

  // Show loading while checking session
  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading application..." />
      </div>
    )
  }

  // Don't render if authenticated (will redirect)
  if (session) {
    return null
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Navigation Header */}
      <nav className="relative z-50 bg-white/80 backdrop-blur-md shadow-sm border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <div className="relative">
                <img src="/smblogo.png" alt="MagicReach" className="h-10 w-10 mr-3 rounded-xl shadow-md" />
              </div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">MagicReach</h2>
            </div>
            <div className="flex items-center space-x-4">
              <a
                href="/auth/signin"
                className="text-gray-700 hover:text-blue-600 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:bg-blue-50"
              >
                Sign In
              </a>
              <a
                href="/auth/signin"
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                Start Free Trial
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-300/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-300/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-1/3 w-96 h-96 bg-pink-300/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            {/* Hero Content */}
            <div className="mb-12">
              <div className="inline-flex items-center px-4 py-2 bg-blue-100 rounded-full text-blue-800 text-sm font-medium mb-6">
                <span className="animate-pulse mr-2">🚀</span>
                Trusted by 10,000+ businesses worldwide
              </div>
              
              <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight">
                <span className="bg-gradient-to-r from-slate-800 via-gray-900 to-slate-800 bg-clip-text text-transparent">
                  Transform Your
                </span>
                <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent block">
                  Social Media Presence
                </span>
              </h1>
              
              <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-4xl mx-auto leading-relaxed">
                Elevate your brand with AI-driven content creation and intelligent automation. 
                <span className="block mt-2 text-lg text-gray-500 font-light">
                  Trusted by forward-thinking businesses worldwide.
                </span>
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
                <a
                  href="/auth/signin"
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-10 py-4 rounded-xl text-lg font-semibold transition-all duration-200 shadow-xl hover:shadow-2xl transform hover:scale-105 flex items-center justify-center"
                >
                  <span className="mr-2">🚀</span>
                  Start Free Trial - No Credit Card
                </a>
                <button
                  onClick={() => setShowDemoModal(true)}
                  className="bg-white hover:bg-gray-50 text-gray-900 px-10 py-4 rounded-xl text-lg font-semibold border-2 border-gray-200 hover:border-blue-300 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center"
                >
                  <span className="mr-2">📊</span>
                  View Live Demo
                </button>
              </div>

              {/* Trust indicators */}
              <div className="flex flex-wrap justify-center items-center gap-8 text-gray-500 text-sm">
                <div className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  14-day free trial
                </div>
                <div className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  No setup fees
                </div>
                <div className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Cancel anytime
                </div>
                <div className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  24/7 support
                </div>
              </div>
            </div>

            {/* Hero Image/Logo */}
            <div className="relative max-w-2xl mx-auto">
              <div className="relative">
              <img 
                src="/smblogo.png" 
                alt="MagicReach AI Platform" 
                className="w-48 h-48 md:w-64 md:h-64 mx-auto object-contain drop-shadow-2xl"
              />
              </div>
              
              {/* Floating elements */}
              <div className="absolute -top-4 -left-4 bg-white rounded-lg shadow-lg p-3 animate-bounce">
                <div className="text-2xl">📈</div>
              </div>
              <div className="absolute -top-4 -right-4 bg-white rounded-lg shadow-lg p-3 animate-bounce" style={{animationDelay: '0.5s'}}>
                <div className="text-2xl">💡</div>
              </div>
              <div className="absolute -bottom-4 -left-4 bg-white rounded-lg shadow-lg p-3 animate-bounce" style={{animationDelay: '1s'}}>
                <div className="text-2xl">🎯</div>
              </div>
              <div className="absolute -bottom-4 -right-4 bg-white rounded-lg shadow-lg p-3 animate-bounce" style={{animationDelay: '1.5s'}}>
                <div className="text-2xl">🚀</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Social Proof Stats */}
      <div className="bg-white/50 backdrop-blur-sm py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-blue-600 mb-2">10K+</div>
              <div className="text-gray-600">Active Users</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-purple-600 mb-2">1M+</div>
              <div className="text-gray-600">Posts Created</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-pink-600 mb-2">500K+</div>
              <div className="text-gray-600">Campaigns Launched</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-green-600 mb-2">98%</div>
              <div className="text-gray-600">Customer Satisfaction</div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Complete Social Media Solution</h2>
          <p className="text-lg text-gray-600">Everything you need to grow your business on social media</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <a
            href="/dashboard/ideas"
            className="group bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-4">💡</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">AI Content Ideas</h3>
            <p className="text-gray-600 mb-4">Generate engaging content ideas tailored to your business and audience.</p>
            <span className="text-blue-600 font-medium group-hover:text-blue-700">
              Generate Ideas →
            </span>
          </a>

          <a
            href="/dashboard/compose"
            className="group bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-4">✍️</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Compose Posts</h3>
            <p className="text-gray-600 mb-4">Create and edit posts with AI assistance for multiple platforms.</p>
            <span className="text-blue-600 font-medium group-hover:text-blue-700">
              Create Post →
            </span>
          </a>

          <a
            href="/dashboard/schedule"
            className="group bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-4">📅</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Smart Scheduling</h3>
            <p className="text-gray-600 mb-4">Schedule posts across platforms with automatic publishing and mock URLs.</p>
            <span className="text-blue-600 font-medium group-hover:text-blue-700">
              Schedule Posts →
            </span>
          </a>

          <a
            href="/dashboard/analytics"
            className="group bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-4">📊</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Analytics & Insights</h3>
            <p className="text-gray-600 mb-4">Track performance with realistic mock analytics and engagement metrics.</p>
            <span className="text-blue-600 font-medium group-hover:text-blue-700">
              View Analytics →
            </span>
          </a>

          <a
            href="/dashboard"
            className="group bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-4">🎯</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Post Promotion</h3>
            <p className="text-gray-600 mb-4">Promote published posts with mock ad campaigns and targeting options.</p>
            <span className="text-blue-600 font-medium group-hover:text-blue-700">
              Promote Posts →
            </span>
          </a>

          <a
            href="/dashboard/webhooks"
            className="group bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-4">🔔</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Real-time Events</h3>
            <p className="text-gray-600 mb-4">Monitor real-time webhook events for all platform activities.</p>
            <span className="text-blue-600 font-medium group-hover:text-blue-700">
              View Webhooks →
            </span>
          </a>
        </div>
      </div>

      {/* User Journey Section */}
      <div className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Complete User Journey</h2>
            <p className="text-lg text-gray-600">Follow these steps to get the most out of your social media assistant</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">1️⃣</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Register & Onboard</h3>
              <p className="text-gray-600 text-sm">Set up your business profile and preferences</p>
            </div>

            <div className="text-center">
              <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">2️⃣</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Generate & Create</h3>
              <p className="text-gray-600 text-sm">Get AI ideas and compose engaging posts</p>
            </div>

            <div className="text-center">
              <div className="bg-yellow-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">3️⃣</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Schedule & Publish</h3>
              <p className="text-gray-600 text-sm">Auto-publish with mock URLs and analytics</p>
            </div>

            <div className="text-center">
              <div className="bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">4️⃣</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Analyze & Promote</h3>
              <p className="text-gray-600 text-sm">Track performance and run ad campaigns</p>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Testimonials */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-100 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Loved by <span className="text-blue-600">10,000+</span> Businesses Worldwide
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              See how MagicReach is helping businesses of all sizes grow their social media presence and drive real results.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Testimonial 1 */}
            <div className="bg-white rounded-2xl shadow-xl p-8 transform hover:scale-105 transition-all duration-200">
              <div className="flex items-center mb-6">
                <div className="flex text-yellow-400">
                  <span>⭐⭐⭐⭐⭐</span>
                </div>
                <span className="ml-2 text-gray-600 text-sm">5.0</span>
              </div>
              <blockquote className="text-gray-700 mb-6 leading-relaxed">
                "MagicReach transformed our social media strategy completely. We went from posting randomly to having a consistent, engaging presence across all platforms. Our engagement increased by 300% in just 2 months!"
              </blockquote>
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  S
                </div>
                <div className="ml-4">
                  <div className="font-semibold text-gray-900">Sarah Johnson</div>
                  <div className="text-gray-600 text-sm">CEO, Bloom Bakery</div>
                </div>
              </div>
            </div>

            {/* Testimonial 2 */}
            <div className="bg-white rounded-2xl shadow-xl p-8 transform hover:scale-105 transition-all duration-200">
              <div className="flex items-center mb-6">
                <div className="flex text-yellow-400">
                  <span>⭐⭐⭐⭐⭐</span>
                </div>
                <span className="ml-2 text-gray-600 text-sm">5.0</span>
              </div>
              <blockquote className="text-gray-700 mb-6 leading-relaxed">
                "The AI content suggestions are incredible! It's like having a social media expert on our team 24/7. We've saved 15+ hours per week while doubling our follower growth rate."
              </blockquote>
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-teal-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  M
                </div>
                <div className="ml-4">
                  <div className="font-semibold text-gray-900">Michael Chen</div>
                  <div className="text-gray-600 text-sm">Marketing Director, TechFlow</div>
                </div>
              </div>
            </div>

            {/* Testimonial 3 */}
            <div className="bg-white rounded-2xl shadow-xl p-8 transform hover:scale-105 transition-all duration-200">
              <div className="flex items-center mb-6">
                <div className="flex text-yellow-400">
                  <span>⭐⭐⭐⭐⭐</span>
                </div>
                <span className="ml-2 text-gray-600 text-sm">5.0</span>
              </div>
              <blockquote className="text-gray-700 mb-6 leading-relaxed">
                "As a small business owner, I was struggling to keep up with social media. MagicReach made it so easy! The scheduling feature alone has been a game-changer for my restaurant."
              </blockquote>
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-red-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  A
                </div>
                <div className="ml-4">
                  <div className="font-semibold text-gray-900">Anna Rodriguez</div>
                  <div className="text-gray-600 text-sm">Owner, Spice Garden Restaurant</div>
                </div>
              </div>
            </div>

            {/* Testimonial 4 */}
            <div className="bg-white rounded-2xl shadow-xl p-8 transform hover:scale-105 transition-all duration-200">
              <div className="flex items-center mb-6">
                <div className="flex text-yellow-400">
                  <span>⭐⭐⭐⭐⭐</span>
                </div>
                <span className="ml-2 text-gray-600 text-sm">5.0</span>
              </div>
              <blockquote className="text-gray-700 mb-6 leading-relaxed">
                "The analytics dashboard gives us insights we never had before. We can now see exactly what content resonates with our audience and optimize our strategy accordingly."
              </blockquote>
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  D
                </div>
                <div className="ml-4">
                  <div className="font-semibold text-gray-900">David Thompson</div>
                  <div className="text-gray-600 text-sm">Founder, FitLife Gym</div>
                </div>
              </div>
            </div>

            {/* Testimonial 5 */}
            <div className="bg-white rounded-2xl shadow-xl p-8 transform hover:scale-105 transition-all duration-200">
              <div className="flex items-center mb-6">
                <div className="flex text-yellow-400">
                  <span>⭐⭐⭐⭐⭐</span>
                </div>
                <span className="ml-2 text-gray-600 text-sm">5.0</span>
              </div>
              <blockquote className="text-gray-700 mb-6 leading-relaxed">
                "MagicReach helped us scale our social media efforts without hiring additional staff. The ROI has been phenomenal - we've seen a 250% increase in leads from social media."
              </blockquote>
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-yellow-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  L
                </div>
                <div className="ml-4">
                  <div className="font-semibold text-gray-900">Lisa Park</div>
                  <div className="text-gray-600 text-sm">VP Marketing, GreenTech Solutions</div>
                </div>
              </div>
            </div>

            {/* Testimonial 6 */}
            <div className="bg-white rounded-2xl shadow-xl p-8 transform hover:scale-105 transition-all duration-200">
              <div className="flex items-center mb-6">
                <div className="flex text-yellow-400">
                  <span>⭐⭐⭐⭐⭐</span>
                </div>
                <span className="ml-2 text-gray-600 text-sm">5.0</span>
              </div>
              <blockquote className="text-gray-700 mb-6 leading-relaxed">
                "The customer support is outstanding! They helped us set up everything perfectly and we were seeing results within the first week. Highly recommend to any business serious about social media."
              </blockquote>
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-r from-teal-500 to-cyan-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  J
                </div>
                <div className="ml-4">
                  <div className="font-semibold text-gray-900">James Wilson</div>
                  <div className="text-gray-600 text-sm">Owner, Wilson Photography</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 py-20">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Transform Your Social Media?
          </h2>
          <p className="text-xl text-blue-100 mb-8 leading-relaxed">
            Join thousands of businesses already growing with MagicReach. Start your free trial today and see the difference AI-powered social media management can make.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <a
              href="/auth/signin"
              className="bg-white text-blue-600 px-10 py-4 rounded-xl text-lg font-semibold hover:bg-gray-100 transition-all duration-200 shadow-xl hover:shadow-2xl transform hover:scale-105 flex items-center justify-center"
            >
              <span className="mr-2">🚀</span>
              Start Your Free Trial Now
            </a>
            <a
              href="/auth/signin"
              className="border-2 border-white text-white px-10 py-4 rounded-xl text-lg font-semibold hover:bg-white hover:text-blue-600 transition-all duration-200 flex items-center justify-center"
            >
              <span className="mr-2">💬</span>
              Talk to Our Team
            </a>
          </div>

          <div className="flex flex-wrap justify-center items-center gap-8 text-blue-100 text-sm">
            <div className="flex items-center">
              <span className="text-green-400 mr-2">✓</span>
              No credit card required
            </div>
            <div className="flex items-center">
              <span className="text-green-400 mr-2">✓</span>
              14-day free trial
            </div>
            <div className="flex items-center">
              <span className="text-green-400 mr-2">✓</span>
              Setup in under 5 minutes
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center mb-4">
                <img src="/smblogo.png" alt="MagicReach" className="h-8 w-8 mr-3 rounded-lg" />
                <h3 className="text-xl font-bold">MagicReach</h3>
              </div>
              <p className="text-gray-400 mb-4 max-w-md">
                AI-powered social media management platform helping businesses grow their online presence with intelligent automation and insights.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <span className="sr-only">Twitter</span>
                  <span className="text-xl">🐦</span>
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <span className="sr-only">LinkedIn</span>
                  <span className="text-xl">💼</span>
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <span className="sr-only">Facebook</span>
                  <span className="text-xl">📘</span>
                </a>
              </div>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="/dashboard/ideas" className="hover:text-white transition-colors">AI Content Ideas</a></li>
                <li><a href="/dashboard/compose" className="hover:text-white transition-colors">Post Composer</a></li>
                <li><a href="/dashboard/schedule" className="hover:text-white transition-colors">Smart Scheduling</a></li>
                <li><a href="/dashboard/analytics" className="hover:text-white transition-colors">Analytics</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 MagicReach. All rights reserved. Built with ❤️ for growing businesses.</p>
          </div>
        </div>
      </footer>

      {/* Demo Video Modal - Lazy loaded */}
      {showDemoModal && (
        <Suspense fallback={
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
            <LoadingSpinner size="lg" text="Loading demo..." />
          </div>
        }>
          <DemoModal onClose={() => setShowDemoModal(false)} />
        </Suspense>
      )}
    </main>
  )
}
