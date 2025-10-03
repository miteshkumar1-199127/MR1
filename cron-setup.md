# Cron Job Setup for Post Scheduler

This document explains how to set up a cron job to automatically process scheduled posts.

## Option 1: Using System Cron (Linux/macOS)

1. Open your crontab:
```bash
crontab -e
```

2. Add this line to run the scheduler every minute:
```bash
* * * * * curl -X POST http://localhost:3000/api/scheduler
```

3. Or run every 5 minutes:
```bash
*/5 * * * * curl -X POST http://localhost:3000/api/scheduler
```

## Option 2: Using Windows Task Scheduler

1. Open Task Scheduler
2. Create Basic Task
3. Set trigger to run every 1-5 minutes
4. Set action to start a program:
   - Program: `curl`
   - Arguments: `-X POST http://localhost:3000/api/scheduler`

## Option 3: Using External Cron Services

### Using cron-job.org (Free)
1. Go to https://cron-job.org
2. Create account and add new cron job
3. Set URL: `https://yourdomain.com/api/scheduler`
4. Set method: POST
5. Set schedule: Every 1-5 minutes

### Using EasyCron (Free tier available)
1. Go to https://www.easycron.com
2. Create account and add new cron job
3. Set URL: `https://yourdomain.com/api/scheduler`
4. Set HTTP method: POST
5. Set schedule: Every 1-5 minutes

## Option 4: Using Vercel Cron Jobs (if deployed on Vercel)

Add to your `vercel.json`:
```json
{
  "crons": [
    {
      "path": "/api/scheduler",
      "schedule": "* * * * *"
    }
  ]
}
```

## Testing the Scheduler

You can manually test the scheduler by making a POST request:

```bash
curl -X POST http://localhost:3000/api/scheduler
```

Or check the status:

```bash
curl http://localhost:3000/api/scheduler
```

## Production Considerations

1. **Frequency**: Don't run more frequently than every minute to avoid overwhelming your database
2. **Monitoring**: Set up logging to monitor scheduler execution
3. **Error Handling**: The scheduler includes error handling and will mark failed posts appropriately
4. **Database Performance**: Consider adding indexes if you have many scheduled posts

## Environment Variables

Make sure these are set in production:
- `DATABASE_URL`: Your production database URL
- `NODE_ENV=production`: Enables production optimizations

## Monitoring

The scheduler API returns detailed information about processed posts:
- Number of posts processed
- Success/failure status for each post
- Generated mock URLs
- Error messages for failed posts

You can integrate this with monitoring services like:
- Sentry for error tracking
- DataDog for metrics
- Custom logging solutions
