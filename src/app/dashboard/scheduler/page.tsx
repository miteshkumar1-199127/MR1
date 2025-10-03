'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'

interface ScheduleStatus {
  pendingDue: number
  upcomingSchedules: Array<{
    id: string
    postTitle: string
    platform: string
    scheduledAt: string
    timeUntilPublish: number
  }>
}

interface ProcessResult {
  processed: number
  results: Array<{
    scheduleId: string
    postId: string
    platform: string
    publishedUrl?: string
    status: string
    error?: string
  }>
  timestamp: string
}

export default function SchedulerPage() {
  const [status, setStatus] = useState<ScheduleStatus | null>(null)
  const [lastProcessResult, setLastProcessResult] = useState<ProcessResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [autoRefresh, setAutoRefresh] = useState(true)

  const fetchStatus = async () => {
    try {
      const response = await fetch('/api/scheduler')
      const data = await response.json()
      
      if (data.success) {
        setStatus(data.data)
      }
    } catch (error) {
      console.error('Error fetching scheduler status:', error)
    }
  }

  const processScheduledPosts = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/scheduler?action=process')
      const data = await response.json()
      
      if (data.success) {
        setLastProcessResult(data.data)
        // Refresh status after processing
        await fetchStatus()
      }
    } catch (error) {
      console.error('Error processing scheduled posts:', error)
    } finally {
      setIsLoading(false)
    }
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

  useEffect(() => {
    fetchStatus()
    
    if (autoRefresh) {
      const interval = setInterval(fetchStatus, 30000) // Refresh every 30 seconds
      return () => clearInterval(interval)
    }
  }, [autoRefresh])

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Post Scheduler</h1>
        <div className="flex gap-2">
          <Button
            onClick={() => setAutoRefresh(!autoRefresh)}
            variant={autoRefresh ? "default" : "outline"}
          >
            Auto Refresh: {autoRefresh ? 'ON' : 'OFF'}
          </Button>
          <Button onClick={fetchStatus} variant="outline">
            Refresh Status
          </Button>
          <Button 
            onClick={processScheduledPosts} 
            disabled={isLoading}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isLoading ? 'Processing...' : 'Process Due Posts'}
          </Button>
        </div>
      </div>

      {/* Current Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Current Status</h2>
          {status ? (
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Posts Due for Publishing:</span>
                <span className={`font-bold ${status.pendingDue > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {status.pendingDue}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Upcoming Scheduled Posts:</span>
                <span className="font-bold text-blue-600">
                  {status.upcomingSchedules.length}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-gray-500">Loading status...</p>
          )}
        </div>

        {/* Last Process Result */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Last Process Result</h2>
          {lastProcessResult ? (
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Posts Processed:</span>
                <span className="font-bold text-green-600">
                  {lastProcessResult.processed}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Timestamp:</span>
                <span className="text-sm text-gray-600">
                  {new Date(lastProcessResult.timestamp).toLocaleString()}
                </span>
              </div>
              {lastProcessResult.results.length > 0 && (
                <div className="mt-4">
                  <h3 className="font-medium mb-2">Results:</h3>
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {lastProcessResult.results.map((result, index) => (
                      <div key={index} className={`text-sm p-2 rounded ${
                        result.status === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
                      }`}>
                        <div className="font-medium">{result.platform}</div>
                        {result.status === 'success' ? (
                          <div className="text-xs">{result.publishedUrl}</div>
                        ) : (
                          <div className="text-xs">{result.error}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-gray-500">No recent processing results</p>
          )}
        </div>
      </div>

      {/* Upcoming Schedules */}
      {status && status.upcomingSchedules.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Upcoming Scheduled Posts</h2>
          <div className="overflow-x-auto">
            <table className="w-full table-auto">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Post Title</th>
                  <th className="text-left py-2">Platform</th>
                  <th className="text-left py-2">Scheduled Time</th>
                  <th className="text-left py-2">Time Until Publish</th>
                </tr>
              </thead>
              <tbody>
                {status.upcomingSchedules.map((schedule) => (
                  <tr key={schedule.id} className="border-b">
                    <td className="py-2 pr-4">
                      <div className="font-medium truncate max-w-xs">
                        {schedule.postTitle}
                      </div>
                    </td>
                    <td className="py-2 pr-4">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm">
                        {schedule.platform}
                      </span>
                    </td>
                    <td className="py-2 pr-4 text-sm text-gray-600">
                      {new Date(schedule.scheduledAt).toLocaleString()}
                    </td>
                    <td className="py-2">
                      <span className="text-sm font-medium">
                        {formatTimeUntil(schedule.timeUntilPublish)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="bg-blue-50 p-6 rounded-lg">
        <h2 className="text-xl font-semibold mb-4 text-blue-800">How It Works</h2>
        <div className="space-y-2 text-blue-700">
          <p>• The scheduler automatically checks for posts that are due for publishing</p>
          <p>• When a scheduled time passes, posts are marked as published and assigned mock URLs</p>
          <p>• Mock URLs follow the format: https://mock.social/{`{platform}`}/{`{postId}`}</p>
          <p>• You can manually trigger processing using the "Process Due Posts" button</p>
          <p>• For production use, set up a cron job to call: POST /api/scheduler</p>
        </div>
      </div>
    </div>
  )
}
