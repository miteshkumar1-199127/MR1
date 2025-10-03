'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'

export default function OnboardPage() {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [businessData, setBusinessData] = useState({
    name: '',
    industry: '',
    description: '',
    website: '',
    socialGoals: [] as string[],
    targetAudience: '',
    contentTypes: [] as string[]
  })
  const router = useRouter()

  const industries = [
    'Restaurant/Food Service',
    'Retail/E-commerce',
    'Health & Wellness',
    'Professional Services',
    'Beauty & Personal Care',
    'Fitness & Sports',
    'Technology',
    'Real Estate',
    'Education',
    'Other'
  ]

  const socialGoals = [
    'Increase brand awareness',
    'Drive website traffic',
    'Generate leads',
    'Boost sales',
    'Build community',
    'Customer support'
  ]

  const contentTypes = [
    'Product photos',
    'Behind-the-scenes',
    'Educational content',
    'Customer testimonials',
    'Promotional offers',
    'Industry news'
  ]

  const handleInputChange = (field: string, value: string) => {
    setBusinessData(prev => ({ ...prev, [field]: value }))
  }

  const handleArrayToggle = (field: string, value: string) => {
    setBusinessData(prev => ({
      ...prev,
      [field]: prev[field as keyof typeof prev].includes(value)
        ? (prev[field as keyof typeof prev] as string[]).filter(item => item !== value)
        : [...(prev[field as keyof typeof prev] as string[]), value]
    }))
  }

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1)
    } else {
      handleComplete()
    }
  }

  const handleComplete = async () => {
    setLoading(true)
    try {
      // Create business profile
      const response = await fetch('/api/business', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(businessData)
      })

      if (!response.ok) {
        throw new Error('Failed to create business profile')
      }

      const result = await response.json()
      
      // Store business ID in localStorage for demo purposes
      localStorage.setItem('businessId', result.business.id)
      
      // Redirect to dashboard
      router.push('/dashboard')
    } catch (error) {
      console.error('Onboarding error:', error)
      alert('Failed to complete onboarding. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const isStepValid = () => {
    switch (step) {
      case 1:
        return businessData.name && businessData.industry
      case 2:
        return businessData.description && businessData.targetAudience
      case 3:
        return businessData.socialGoals.length > 0
      case 4:
        return businessData.contentTypes.length > 0
      default:
        return false
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-8">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-600">Step {step} of 4</span>
            <span className="text-sm text-gray-500">{Math.round((step / 4) * 100)}% Complete</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(step / 4) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Step 1: Business Basics */}
        {step === 1 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to SMB Social Assistant!</h2>
            <p className="text-gray-600 mb-6">Let's start by learning about your business.</p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Business Name *
                </label>
                <input
                  type="text"
                  value={businessData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your business name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Industry *
                </label>
                <select
                  value={businessData.industry}
                  onChange={(e) => handleInputChange('industry', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select your industry</option>
                  {industries.map(industry => (
                    <option key={industry} value={industry}>{industry}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Website (Optional)
                </label>
                <input
                  type="url"
                  value={businessData.website}
                  onChange={(e) => handleInputChange('website', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="https://your-website.com"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Business Details */}
        {step === 2 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Tell us more about your business</h2>
            <p className="text-gray-600 mb-6">This helps us create better content for you.</p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Business Description *
                </label>
                <textarea
                  value={businessData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Describe what your business does, your products/services, and what makes you unique..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Audience *
                </label>
                <textarea
                  value={businessData.targetAudience}
                  onChange={(e) => handleInputChange('targetAudience', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Describe your ideal customers (age, interests, demographics, etc.)"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Social Media Goals */}
        {step === 3 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">What are your social media goals?</h2>
            <p className="text-gray-600 mb-6">Select all that apply to help us tailor your experience.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {socialGoals.map(goal => (
                <label key={goal} className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="checkbox"
                    checked={businessData.socialGoals.includes(goal)}
                    onChange={() => handleArrayToggle('socialGoals', goal)}
                    className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="text-sm font-medium text-gray-700">{goal}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Content Preferences */}
        {step === 4 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">What type of content interests you?</h2>
            <p className="text-gray-600 mb-6">This helps us suggest relevant content ideas.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {contentTypes.map(type => (
                <label key={type} className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="checkbox"
                    checked={businessData.contentTypes.includes(type)}
                    onChange={() => handleArrayToggle('contentTypes', type)}
                    className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="text-sm font-medium text-gray-700">{type}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8">
          <Button
            variant="outline"
            onClick={() => setStep(step - 1)}
            disabled={step === 1}
          >
            Previous
          </Button>
          
          <Button
            onClick={handleNext}
            disabled={!isStepValid() || loading}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {loading ? 'Setting up...' : step === 4 ? 'Complete Setup' : 'Next'}
          </Button>
        </div>
      </div>
    </div>
  )
}
