# Social Media Analytics System

This document describes the comprehensive analytics system that generates mock analytics for published social media posts based on intelligent rules and displays them in a rich dashboard interface.

## Overview

The analytics system automatically generates realistic mock analytics for published posts based on content characteristics and platform-specific behaviors. It provides comprehensive insights through totals, platform breakdowns, top-performing posts, and daily trends.

## Analytics Generation Rules

### Content-Based Factors

1. **Caption Length Impact**
   - Short captions (< 100 chars): Base impressions
   - Medium captions (100-200 chars): +20% impressions
   - Long captions (200+ chars): +50% impressions

2. **Media Presence**
   - Posts with media URLs: +40% impressions boost
   - Text-only posts: Standard impressions

3. **Timing Effects**
   - Weekend posts (Saturday/Sunday): +30% engagement boost
   - Weekday posts: Standard engagement

### Platform-Specific Multipliers

1. **Instagram**
   - Impressions: 1.2x multiplier (higher reach)
   - Likes: 1.0x multiplier (standard)
   - Comments: 0.8x multiplier (lower comment rate)
   - Clicks: 0.6x multiplier (lower click-through)

2. **Facebook**
   - Impressions: 1.0x multiplier (standard)
   - Likes: 0.8x multiplier (lower like rate)
   - Comments: 1.2x multiplier (higher engagement)
   - Clicks: 1.0x multiplier (standard)

3. **WhatsApp**
   - Impressions: 0.5x multiplier (smaller reach)
   - Likes: 0.3x multiplier (limited reaction options)
   - Comments: 0.2x multiplier (private conversations)
   - Clicks: 1.5x multiplier (higher click-through rate)

## System Components

### 1. Analytics Generation (`src/app/api/scheduler/route.ts`)

The scheduler automatically generates analytics when posts are published:

```javascript
function generateMockAnalytics(post, platform, publishedAt) {
  // Analyzes caption length, media presence, timing
  // Applies platform-specific multipliers
  // Returns realistic engagement metrics
}
```

### 2. Analytics API (`src/app/api/analytics/route.ts`)

Provides comprehensive analytics data:
- **GET `/api/analytics?businessId={id}&timeRange={days}`**
- Returns totals, platform stats, top posts, daily trends

### 3. Analytics Dashboard (`src/app/dashboard/analytics/page.tsx`)

Rich web interface featuring:
- Overview cards with key metrics
- Platform performance comparison
- Top-performing posts table with mock URLs
- Daily performance chart
- Time range filtering (7, 30, 90 days)

## Analytics Metrics

### Core Metrics
- **Impressions**: Total reach across all platforms
- **Likes**: Engagement through likes/reactions
- **Comments**: User comments and replies
- **Clicks**: Click-through to mock URLs
- **Engagement Rate**: (Likes + Comments) / Impressions × 100

### Calculated Fields
- **Engagement Score**: Impressions + (Likes × 10) + (Comments × 15)
- **Platform Distribution**: Analytics split across selected platforms
- **Daily Trends**: Day-by-day performance tracking

## Mock URL Generation

Published posts receive platform-specific mock URLs:
- Instagram: `https://mock.social/instagram/{postId}`
- Facebook: `https://mock.social/facebook/{postId}`
- WhatsApp: `https://mock.social/whatsapp/{postId}`

## API Endpoints

### Analytics Endpoint
```
GET /api/analytics?businessId={businessId}&timeRange={days}
```

**Response Structure:**
```json
{
  "success": true,
  "data": {
    "totals": {
      "posts": 10,
      "impressions": 15420,
      "likes": 892,
      "comments": 156,
      "clicks": 234,
      "engagementRate": 6.79
    },
    "platformStats": {
      "instagram": { "posts": 5, "impressions": 8500, ... },
      "facebook": { "posts": 4, "impressions": 5200, ... },
      "whatsapp": { "posts": 3, "impressions": 1720, ... }
    },
    "topPosts": [...],
    "dailyAnalytics": [...],
    "timeRange": 30
  }
}
```

## Dashboard Features

### Overview Cards
- Total posts published
- Total impressions across platforms
- Total likes and comments
- Overall engagement rate
- Total clicks to mock URLs

### Platform Performance
- Visual comparison of platform metrics
- Color-coded platform cards
- Individual platform statistics

### Top Performing Posts
- Ranked by engagement score
- Shows title, caption preview, platforms
- Displays all key metrics
- Links to mock URLs for each platform
- Publication dates

### Daily Analytics Chart
- Visual representation of daily performance
- Hover tooltips with detailed metrics
- Responsive bar chart design

### Time Range Filtering
- Last 7 days
- Last 30 days
- Last 90 days
- Real-time data refresh

## Testing and Demonstration

### Test Script (`test-analytics.js`)
Comprehensive test script that:
1. Creates posts with different characteristics
2. Processes them through the scheduler
3. Displays generated analytics
4. Demonstrates rule-based generation

**Run the test:**
```bash
node test-analytics.js
```

### Test Scenarios
The test script creates posts with varying:
- Caption lengths (short, medium, long)
- Media presence (with/without URLs)
- Platform combinations
- Scheduling times

## Usage Examples

### Creating Analytics-Rich Posts
```javascript
// Long caption with media = high engagement
const post = {
  title: 'Product Launch',
  caption: 'Very long detailed caption about the product...',
  platforms: ['instagram', 'facebook'],
  mediaUrl: 'https://example.com/image.jpg',
  status: 'scheduled',
  scheduledAt: weekendDate // Weekend boost
}
```

### Fetching Analytics
```javascript
const response = await fetch('/api/analytics?businessId=demo&timeRange=30')
const analytics = await response.json()
```

### Dashboard Access
Visit `/dashboard/analytics` to view:
- Real-time analytics dashboard
- Interactive charts and tables
- Platform performance comparison
- Top-performing content insights

## Analytics Rules in Action

### Example: Long Caption + Media + Weekend
```
Base impressions: 300
+ Long caption (200+ chars): +50% = 450
+ Media present: +40% = 630
+ Weekend posting: +30% = 819
+ Instagram multiplier: ×1.2 = 983 impressions
```

### Example: Short Caption + WhatsApp
```
Base impressions: 200
+ Short caption: No bonus = 200
+ WhatsApp multiplier: ×0.5 = 100 impressions
+ WhatsApp click multiplier: ×1.5 = Higher clicks
```

## Production Considerations

### Performance
- Analytics are generated once when posts are published
- Dashboard queries are optimized with proper indexing
- Time range filtering reduces data load

### Scalability
- Platform stats calculated on-demand
- Daily analytics pre-aggregated
- Top posts ranked by engagement score

### Extensibility
- Easy to add new platforms
- Configurable multipliers
- Additional metrics can be added

## Future Enhancements

1. **Advanced Analytics**
   - Sentiment analysis simulation
   - Hashtag performance tracking
   - Optimal posting time recommendations

2. **Comparative Analytics**
   - Period-over-period comparisons
   - Competitor benchmarking simulation
   - Industry average comparisons

3. **Export Features**
   - PDF report generation
   - CSV data export
   - Scheduled email reports

4. **Real-time Updates**
   - WebSocket integration
   - Live dashboard updates
   - Push notifications for milestones

## Troubleshooting

### Common Issues

1. **No Analytics Data**
   - Ensure posts are published (not just scheduled)
   - Check business ID parameter
   - Verify time range includes published posts

2. **Incorrect Calculations**
   - Analytics are generated once at publish time
   - Re-processing posts will generate new analytics
   - Platform distribution is approximate

3. **Dashboard Loading Issues**
   - Check API endpoint accessibility
   - Verify business ID exists
   - Ensure database contains published posts

### Debug Commands
```bash
# Test analytics generation
node test-analytics.js

# Check published posts
curl "http://localhost:3000/api/posts?businessId=demo&status=published"

# Fetch analytics directly
curl "http://localhost:3000/api/analytics?businessId=demo&timeRange=7"
```

This analytics system provides realistic, rule-based mock analytics that demonstrate how different content strategies and platform choices affect social media performance.
