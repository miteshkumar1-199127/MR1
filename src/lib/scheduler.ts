import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Generate mock URL for published posts
function generateMockUrl(platform: string, postId: string): string {
  return `https://mock.social/${platform}/${postId}`
}

// Function to check and publish scheduled posts
export async function processScheduledPosts() {
  try {
    const now = new Date()
    
    // Find all pending schedules that are due for publishing
    const dueSchedules = await prisma.schedule.findMany({
      where: {
        status: 'pending',
        scheduledAt: {
          lte: now
        }
      },
      include: {
        post: true,
        business: true
      }
    })

    console.log(`Found ${dueSchedules.length} posts ready for publishing`)

    for (const schedule of dueSchedules) {
      try {
        // Generate mock URL for this platform/post combination
        const mockUrl = generateMockUrl(schedule.platform, schedule.postId)
        
        // Update the schedule to published status with mock URL
        await prisma.schedule.update({
          where: {
            id: schedule.id
          },
          data: {
            status: 'published',
            publishedUrl: mockUrl,
            updatedAt: now
          }
        })

        // Check if all schedules for this post are now published
        const remainingPendingSchedules = await prisma.schedule.count({
          where: {
            postId: schedule.postId,
            status: 'pending'
          }
        })

        // If no more pending schedules for this post, update the post status
        if (remainingPendingSchedules === 0) {
          await prisma.post.update({
            where: {
              id: schedule.postId
            },
            data: {
              status: 'published',
              publishedAt: now,
              updatedAt: now
            }
          })
        }

        console.log(`Published post ${schedule.postId} on ${schedule.platform} - URL: ${mockUrl}`)
        
      } catch (error) {
        console.error(`Error publishing schedule ${schedule.id}:`, error)
        
        // Mark this schedule as failed
        await prisma.schedule.update({
          where: {
            id: schedule.id
          },
          data: {
            status: 'failed',
            errorMessage: error instanceof Error ? error.message : 'Unknown error',
            updatedAt: now
          }
        })
      }
    }

    return {
      processed: dueSchedules.length,
      timestamp: now.toISOString()
    }

  } catch (error) {
    console.error('Error in processScheduledPosts:', error)
    throw error
  }
}

// Background task runner
class SchedulerService {
  private intervalId: NodeJS.Timeout | null = null
  private isRunning = false

  start(intervalMinutes: number = 1) {
    if (this.isRunning) {
      console.log('Scheduler is already running')
      return
    }

    console.log(`Starting scheduler service with ${intervalMinutes} minute interval`)
    this.isRunning = true

    // Run immediately on start
    this.processScheduledPosts()

    // Then run at specified intervals
    this.intervalId = setInterval(() => {
      this.processScheduledPosts()
    }, intervalMinutes * 60 * 1000)
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
    this.isRunning = false
    console.log('Scheduler service stopped')
  }

  private async processScheduledPosts() {
    try {
      const result = await processScheduledPosts()
      if (result.processed > 0) {
        console.log(`Scheduler processed ${result.processed} posts at ${result.timestamp}`)
      }
    } catch (error) {
      console.error('Scheduler error:', error)
    }
  }

  getStatus() {
    return {
      isRunning: this.isRunning,
      intervalId: this.intervalId !== null
    }
  }
}

// Export singleton instance
export const schedulerService = new SchedulerService()

// Auto-start the scheduler in production
if (process.env.NODE_ENV === 'production') {
  schedulerService.start(1) // Check every minute in production
} else {
  // In development, check every 30 seconds for faster testing
  schedulerService.start(0.5)
}
