# Post Scheduler Implementation

This document describes the complete implementation of the background task system for processing scheduled social media posts.

## Overview

The scheduler system automatically checks for scheduled posts and marks them as published when their scheduled time passes. For each published post, it generates fake URLs in the format `https://mock.social/{platform}/{postId}` and stores them in the database.

## Components

### 1. Database Schema Updates

**File**: `prisma/schema.prisma`

Added `publishedUrl` field to the `Schedule` model to store mock URLs for published posts:

```prisma
model Schedule {
  // ... existing fields
  publishedUrl String? // Mock URL for published posts
}
```

### 2. Scheduler API Route

**File**: `src/app/api/scheduler/route.ts`

Main API endpoint that handles:
- **GET**: Returns status of pending and upcoming scheduled posts
- **GET with ?action=process**: Manually triggers processing of due posts
- **POST**: Webhook endpoint for external cron services

Key features:
- Finds all pending schedules that are due for publishing
- Generates mock URLs in format `https://mock.social/{platform}/{postId}`
- Updates schedule status to 'published' with the mock URL
- Updates post status to 'published' when all platforms are published
- Handles errors gracefully and marks failed schedules

### 3. Scheduler Service (Optional)

**File**: `src/lib/scheduler.ts`

Background service that can run in-process (currently has TypeScript issues, use API route instead).

### 4. Dashboard Interface

**File**: `src/app/dashboard/scheduler/page.tsx`

Web interface for monitoring and managing the scheduler:
- View current status (posts due, upcoming schedules)
- Manually trigger processing
- View processing results
- Auto-refresh functionality
- Upcoming schedules table

### 5. Test Script

**File**: `test-scheduler.js`

Node.js script to test scheduler functionality:
- Tests status endpoint
- Tests manual processing
- Tests webhook endpoint
- Can create test scheduled posts

### 6. Cron Setup Documentation

**File**: `cron-setup.md`

Comprehensive guide for setting up automated scheduling using:
- System cron (Linux/macOS)
- Windows Task Scheduler
- External cron services (cron-job.org, EasyCron)
- Vercel Cron Jobs

## How It Works

### 1. Post Creation
When a post is created with `status: 'scheduled'`:
1. Post is saved with `scheduledAt` timestamp
2. Schedule records are created for each platform
3. Each schedule has `status: 'pending'`

### 2. Scheduler Processing
The scheduler runs periodically and:
1. Finds all schedules with `status: 'pending'` and `scheduledAt <= now`
2. For each due schedule:
   - Generates mock URL: `https://mock.social/{platform}/{postId}`
   - Updates schedule: `status: 'published'`, `publishedUrl: mockUrl`
   - Checks if all schedules for the post are published
   - If yes, updates post: `status: 'published'`, `publishedAt: now`

### 3. Error Handling
If processing fails:
- Schedule is marked as `status: 'failed'`
- Error message is stored in `errorMessage` field
- Other schedules for the same post continue processing

## API Endpoints

### GET /api/scheduler
Returns scheduler status:
```json
{
  "success": true,
  "data": {
    "pendingDue": 2,
    "upcomingSchedules": [...]
  }
}
```

### GET /api/scheduler?action=process
Manually triggers processing:
```json
{
  "success": true,
  "message": "Processed 2 scheduled posts",
  "data": {
    "processed": 2,
    "results": [...],
    "timestamp": "2025-10-03T06:23:47.000Z"
  }
}
```

### POST /api/scheduler
Webhook endpoint (same response as manual processing).

## Setup Instructions

### 1. Database Migration
Update your database schema:
```bash
npx prisma db push
```

### 2. Development Testing
1. Start the Next.js server:
   ```bash
   npm run dev
   ```

2. Test the scheduler:
   ```bash
   node test-scheduler.js
   ```

### 3. Production Setup
Choose one of the cron job options from `cron-setup.md`:

**Example using curl:**
```bash
# Every minute
* * * * * curl -X POST https://yourdomain.com/api/scheduler

# Every 5 minutes
*/5 * * * * curl -X POST https://yourdomain.com/api/scheduler
```

## Mock URL Format

Published posts receive mock URLs in this format:
- Instagram: `https://mock.social/instagram/{postId}`
- Facebook: `https://mock.social/facebook/{postId}`
- WhatsApp: `https://mock.social/whatsapp/{postId}`

## Monitoring

### Dashboard
Access the scheduler dashboard at `/dashboard/scheduler` to:
- View current status
- Monitor upcoming posts
- Manually trigger processing
- View processing results

### API Monitoring
Monitor the scheduler by calling:
```bash
curl https://yourdomain.com/api/scheduler
```

### Logging
The scheduler logs all activities:
- Posts found for processing
- Successful publications with URLs
- Errors and failures
- Processing summaries

## Production Considerations

1. **Frequency**: Run every 1-5 minutes (don't exceed every minute)
2. **Database Performance**: Consider indexes on `scheduledAt` and `status` fields
3. **Error Monitoring**: Set up alerts for failed schedules
4. **Backup**: Ensure database backups include schedule data
5. **Scaling**: For high volume, consider using a proper job queue system

## Troubleshooting

### Common Issues

1. **TypeScript Errors**: Use the API route instead of the lib service
2. **Database Connection**: Ensure Prisma client is properly configured
3. **Cron Not Running**: Check cron service status and logs
4. **Posts Not Publishing**: Check `scheduledAt` timestamps and server timezone

### Debug Commands

```bash
# Check scheduler status
curl http://localhost:3000/api/scheduler

# Manually trigger processing
curl -X POST http://localhost:3000/api/scheduler

# Test with the test script
node test-scheduler.js
```

## Future Enhancements

1. **Real Social Media Integration**: Replace mock URLs with actual API calls
2. **Retry Logic**: Implement exponential backoff for failed posts
3. **Batch Processing**: Process multiple posts in batches for better performance
4. **Analytics**: Track publishing success rates and timing
5. **Notifications**: Send alerts when posts are published or fail
6. **Queue System**: Use Redis or similar for more robust job processing
