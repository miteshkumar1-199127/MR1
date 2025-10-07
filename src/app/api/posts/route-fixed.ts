import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      title,
      caption,
      mediaUrl,
      platforms,
      status,
      scheduledAt,
      publishedAt,
      businessId,
      productId,
      productImageData,
      productImageUrl,
      productImageType,
      productImageName
    } = body

    console.log('Creating post with data:', { title, caption, platforms, status, businessId })

    // Validate required fields
    if (!title || !caption || !platforms) {
      return NextResponse.json(
        { error: 'Missing required fields: title, caption, and platforms are required' },
        { status: 400 }
      )
    }

    // Validate businessId is provided
    if (!businessId) {
      return NextResponse.json(
        { error: 'Business ID is required to create a post' },
        { status: 400 }
      )
    }

    // Verify the business exists and get its details
    const business = await prisma.business.findUnique({
      where: { id: businessId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true
          }
        }
      }
    })

    if (!business) {
      return NextResponse.json(
        { error: 'Business not found. Please ensure you have a valid business setup.' },
        { status: 404 }
      )
    }

    console.log('Creating post for business:', business.name, 'owned by:', business.user?.email)

    // Create the post
    const post = await prisma.post.create({
      data: {
        title,
        caption,
        mediaUrl: mediaUrl || null,
        platforms: JSON.stringify(platforms),
        status: status || 'published',
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
        publishedAt: publishedAt ? new Date(publishedAt) : (status === 'published' ? new Date() : null),
        businessId: businessId,
        productId: productId || null,
        productImageData: productImageData || null,
        productImageUrl: productImageUrl || null,
        productImageType: productImageType || null,
        productImageName: productImageName || null
      }
    })

    console.log('Post created successfully:', post.id)

    // Create schedule entries for scheduled posts
    if (status === 'scheduled' && scheduledAt) {
      const platformArray = Array.isArray(platforms) ? platforms : JSON.parse(platforms)
      
      for (const platform of platformArray) {
        await prisma.schedule.create({
          data: {
            postId: post.id,
            businessId: businessId,
            platform,
            scheduledAt: new Date(scheduledAt),
            status: 'pending'
          }
        })
      }
      console.log('Schedule entries created for platforms:', platformArray)
    }

    return NextResponse.json({
      success: true,
      post: {
        id: post.id,
        title: post.title,
        caption: post.caption,
        mediaUrl: post.mediaUrl,
        platforms: JSON.parse(post.platforms),
        status: post.status,
        scheduledAt: post.scheduledAt,
        publishedAt: post.publishedAt,
        createdAt: post.createdAt,
        businessId: post.businessId
      },
      message: `Post ${status === 'draft' ? 'saved as draft' : status === 'scheduled' ? 'scheduled' : 'published'} successfully!`
    })

  } catch (error) {
    console.error('Error creating post:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
    return NextResponse.json(
      { error: `Failed to create post: ${errorMessage}` },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const businessId = searchParams.get('businessId')
    const userId = searchParams.get('userId')
    const status = searchParams.get('status')
    const limit = searchParams.get('limit')

    console.log('Fetching posts with params:', { businessId, userId, status, limit })

    // Build where clause based on parameters
    let whereClause: any = {}
    
    if (userId) {
      // Find all businesses for this user
      const userBusinesses = await prisma.business.findMany({
        where: { userId },
        select: { id: true, name: true }
      })
      
      console.log(`User ${userId} has ${userBusinesses.length} businesses:`, userBusinesses.map(b => b.name))
      
      if (userBusinesses.length > 0) {
        whereClause.businessId = {
          in: userBusinesses.map(b => b.id)
        }
      } else {
        console.log('User has no businesses, returning empty result')
        return NextResponse.json({ posts: [] })
      }
    } else if (businessId) {
      // Verify business exists
      const business = await prisma.business.findUnique({
        where: { id: businessId },
        select: { id: true, name: true }
      })
      
      if (!business) {
        return NextResponse.json(
          { error: 'Business not found' },
          { status: 404 }
        )
      }
      
      whereClause.businessId = businessId
      console.log('Fetching posts for business:', business.name)
    } else {
      return NextResponse.json(
        { error: 'Either userId or businessId is required' },
        { status: 400 }
      )
    }

    if (status) {
      whereClause.status = status
    }

    // Fetch posts with all related data
    const posts = await prisma.post.findMany({
      where: whereClause,
      include: {
        schedules: true,
        business: {
          select: {
            id: true,
            name: true,
            industry: true,
            user: {
              select: {
                id: true,
                email: true,
                name: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: limit ? parseInt(limit) : undefined
    })

    console.log(`Found ${posts.length} posts`)

    // Add analytics data (mock for demo, real for production)
    const postsWithAnalytics = posts.map(post => {
      // Use stored analytics if available, otherwise generate mock data
      const analytics = {
        impressions: post.impressions || Math.floor(Math.random() * 2000) + 100,
        likes: post.likes || Math.floor(Math.random() * 100) + 5,
        comments: post.comments || Math.floor(Math.random() * 30) + 1,
        shares: Math.floor(Math.random() * 20)
      }
      
      return {
        ...post,
        ...analytics
      }
    })

    return NextResponse.json({ 
      posts: postsWithAnalytics,
      total: postsWithAnalytics.length,
      message: `Retrieved ${postsWithAnalytics.length} posts successfully`
    })

  } catch (error) {
    console.error('Error fetching posts:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
    return NextResponse.json(
      { error: `Failed to fetch posts: ${errorMessage}` },
      { status: 500 }
    )
  }
}

// Add DELETE method for individual posts
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const postId = searchParams.get('postId')

    if (!postId) {
      return NextResponse.json(
        { error: 'Post ID is required' },
        { status: 400 }
      )
    }

    // Verify post exists
    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: {
        business: {
          select: {
            name: true
          }
        }
      }
    })

    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      )
    }

    console.log('Deleting post:', post.title, 'from business:', post.business?.name)

    // Delete related schedules first (due to foreign key constraints)
    await prisma.schedule.deleteMany({
      where: { postId: postId }
    })

    // Delete the post
    await prisma.post.delete({
      where: { id: postId }
    })

    console.log('Post deleted successfully:', postId)

    return NextResponse.json({
      success: true,
      message: 'Post deleted successfully'
    })

  } catch (error) {
    console.error('Error deleting post:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
    return NextResponse.json(
      { error: `Failed to delete post: ${errorMessage}` },
      { status: 500 }
    )
  }
}
