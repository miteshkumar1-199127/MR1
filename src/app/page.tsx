export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              SMB Social Assistant
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Your AI-powered social media management platform. Create, schedule, and promote content across all platforms with ease.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/onboard"
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg text-lg font-semibold transition-colors"
              >
                🚀 Get Started - Register Business
              </a>
              <a
                href="/dashboard"
                className="bg-white hover:bg-gray-50 text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold border-2 border-blue-600 transition-colors"
              >
                📊 View Dashboard
              </a>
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
    </main>
  )
}
