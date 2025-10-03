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
      businessId
    } = body

    // Validate required fields
    if (!title || !caption || !platforms || !businessId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Create the post
    const post = await prisma.post.create({
      data: {
        title,
        caption,
        mediaUrl: mediaUrl || null,
        platforms: JSON.stringify(platforms),
        status,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
        publishedAt: publishedAt ? new Date(publishedAt) : null,
        businessId
      }
    })

    // If the post is scheduled, create schedule records for each platform
    if (status === 'scheduled' && scheduledAt) {
      const platformArray = JSON.parse(platforms)
      
      for (const platform of platformArray) {
        await prisma.schedule.create({
          data: {
            postId: post.id,
            businessId,
            platform,
            scheduledAt: new Date(scheduledAt),
            status: 'pending'
          }
        })
      }
    }

    return NextResponse.json({
      success: true,
      post,
      message: `Post ${status === 'draft' ? 'saved as draft' : status === 'scheduled' ? 'scheduled' : 'published'} successfully`
    })

  } catch (error) {
    console.error('Error creating post:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const businessId = searchParams.get('businessId')
    const status = searchParams.get('status')

    if (!businessId) {
      return NextResponse.json(
        { error: 'Business ID is required' },
        { status: 400 }
      )
    }

    const whereClause: any = { businessId }
    if (status) {
      whereClause.status = status
    }

    const posts = await prisma.post.findMany({
      where: whereClause,
      include: {
        schedules: true,
        business: {
          select: {
            name: true,
            category: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json({ posts })

  } catch (error) {
    console.error('Error fetching posts:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
