# SMB Social Assistant - Setup Guide

## Prerequisites Installation

### 1. Install Node.js and npm

**For Windows:**
1. Go to https://nodejs.org/
2. Download the LTS version (recommended)
3. Run the installer and follow the setup wizard
4. Restart your command prompt/PowerShell

**Verify Installation:**
```bash
node --version
npm --version
```

### 2. Install Dependencies

```bash
# Navigate to project directory
cd smb-social-assistant

# Install all dependencies
npm install

# Generate Prisma client
npx prisma generate

# Set up database
npx prisma db push
```

### 3. Start the Application

```bash
# Start development server
npm run dev
```

The application will be available at: http://localhost:3000

## Alternative: Static Demo

If you can't install Node.js right now, you can view a static demo by opening `demo.html` in your browser.

## Complete User Journey

Once the app is running, follow these steps:

### 1. Business Registration
- Visit http://localhost:3000
- Click "Get Started - Register Business"
- Complete the 4-step onboarding process

### 2. Generate Content Ideas
- Go to Dashboard → Ideas
- Click "Generate Ideas"
- Select category and generate AI content suggestions

### 3. Create and Schedule Posts
- Go to Dashboard → Compose
- Create a new post with title, caption, and platforms
- Schedule it for publishing

### 4. Auto-Publishing
- Posts will auto-publish at scheduled time
- Mock URLs will be generated (https://mock.social/{platform}/{postId})
- Analytics will be automatically generated

### 5. View Analytics
- Go to Dashboard → Analytics
- See comprehensive performance metrics
- View platform-specific data

### 6. Promote Posts
- Go to Dashboard
- Find published posts in "Recent Posts" widget
- Click "Promote" button
- Set budget, targeting, and duration
- Create mock ad campaign

### 7. Monitor Webhooks
- Go to Dashboard → Webhooks
- See real-time events for all activities
- Filter by event type
- Auto-refresh for live updates

## Testing

Run the complete end-to-end test:
```bash
node test-complete-journey.js
```

This will test all 9 steps of the user journey automatically.

## Troubleshooting

### Common Issues:

1. **Port 3000 already in use:**
   ```bash
   npm run dev -- -p 3001
   ```

2. **Database issues:**
   ```bash
   npx prisma db push --force-reset
   ```

3. **Dependencies issues:**
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

## Features Overview

✅ Business Registration & Onboarding
✅ AI Content Idea Generation  
✅ Multi-platform Post Creation
✅ Smart Scheduling System
✅ Auto-Publishing with Mock URLs
✅ Comprehensive Analytics
✅ Post Promotion System
✅ Real-time Webhook Events
✅ Responsive Dashboard
✅ Complete Test Suite

The application provides a complete social media management experience with realistic mock data, perfect for demonstrations and understanding social media marketing workflows.
