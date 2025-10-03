# Post Promotion Feature

This document describes the complete post promotion feature implementation, allowing users to create mock ad campaigns for their published social media posts.

## Overview

The post promotion feature enables SMB users to:
- Promote published posts with mock ad campaigns
- Set budget and targeting options
- View campaign performance with realistic mock data
- Manage campaigns through a user-friendly interface

## Architecture

### Database Schema

The feature uses the `AdCampaign` model in Prisma:

```prisma
model AdCampaign {
  id              String   @id @default(cuid())
  businessId      String
  postId          String
  budget          Float
  duration        Int      // days
  status          String   @default("active") // active, paused, completed
  targetAudience  Json     // locations, interests, age range
  
  // Performance metrics (mock data)
  impressions     Int      @default(0)
  clicks          Int      @default(0)
  spent           Float    @default(0)
  estimatedReach  Int      @default(0)
  estimatedClicks Int      @default(0)
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  // Relations
  post            Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
  business        Business @relation(fields: [businessId], references: [id], onDelete: Cascade)
}
```

### API Endpoints

#### POST /api/ads
Creates a new ad campaign for a published post.

**Request Body:**
```json
{
  "businessId": "string",
  "postId": "string",
  "budget": 50,
  "duration": 7,
  "targetAudience": {
    "locations": ["New York", "Los Angeles"],
    "interests": ["fitness", "health"],
    "ageRange": { "min": 25, "max": 45 }
  }
}
```

**Response:**
```json
{
  "success": true,
  "campaign": {
    "id": "campaign_id",
    "budget": 50,
    "duration": 7,
    "status": "active",
    "estimatedReach": 12500,
    "estimatedClicks": 375,
    "targetAudience": { ... }
  }
}
```

#### GET /api/ads?businessId=xxx
Retrieves all campaigns for a business with performance data.

#### PUT /api/ads
Updates campaign status (pause/resume).

### Components

#### PromotePostModal
A comprehensive modal component for creating ad campaigns:

**Features:**
- Budget selection with preset options
- Location targeting with search
- Interest keywords input
- Age range selection
- Real-time campaign summary
- Success confirmation screen

**Props:**
```typescript
interface PromotePostModalProps {
  isOpen: boolean
  onClose: () => void
  post: Post
  businessId: string
  onSuccess: () => void
}
```

#### Dashboard Integration
The dashboard shows a "Promote" button for published posts in the Recent Posts widget.

## Mock Data Generation

### Campaign Performance
The system generates realistic mock performance data based on:

**Budget-based calculations:**
- Estimated reach: budget × 250 (base multiplier)
- Estimated clicks: reach × 0.03 (3% CTR)
- Daily impressions: reach ÷ duration
- Daily clicks: clicks ÷ duration
- Daily spend: budget ÷ duration

**Platform multipliers:**
- Instagram: 1.2× reach, 1.1× clicks
- Facebook: 1.0× reach, 0.9× clicks  
- WhatsApp: 0.8× reach, 1.3× clicks

**Targeting adjustments:**
- Multiple locations: +20% reach
- Multiple interests: +15% reach
- Broad age range (>20 years): +10% reach

### Performance Simulation
Daily performance updates simulate realistic campaign progression:
- Gradual spend increase
- Fluctuating daily impressions (±20%)
- Realistic click-through rates
- Budget pacing over campaign duration

## User Experience

### Promotion Workflow
1. User views published posts in dashboard
2. Clicks "Promote" button on desired post
3. Modal opens with campaign setup form
4. User configures budget, targeting, and duration
5. Real-time summary shows estimated performance
6. User confirms campaign creation
7. Success screen shows campaign details
8. Campaign appears in ads management (future feature)

### UI/UX Features
- **Intuitive Budget Selection**: Preset options ($10, $25, $50, $100, $200) with custom input
- **Smart Location Targeting**: Search and multi-select for locations
- **Interest Keywords**: Tag-based input for targeting interests
- **Age Range Slider**: Visual age range selection (18-65+)
- **Real-time Preview**: Live updates of estimated reach and costs
- **Success Confirmation**: Clear confirmation with campaign summary

## Testing

### Test Script
Run the promotion feature test:

```bash
cd smb-social-assistant
node test-promotion.js
```

The test covers:
- Creating published posts
- Campaign creation with various targeting options
- Performance data generation
- Dashboard integration
- Complete workflow validation

### Manual Testing
1. Start the development server: `npm run dev`
2. Navigate to `/dashboard`
3. Create and publish a post
4. Click "Promote" on the published post
5. Configure campaign settings
6. Verify campaign creation and mock performance

## Implementation Details

### State Management
The dashboard uses React state to manage:
- Modal visibility (`promoteModalOpen`)
- Selected post (`selectedPost`)
- Campaign form data
- Success/error states

### Error Handling
- Validates required fields before submission
- Handles API errors gracefully
- Shows user-friendly error messages
- Prevents duplicate campaign creation

### Performance Optimization
- Lazy loading of modal component
- Debounced search for location targeting
- Optimistic UI updates
- Efficient re-rendering with proper keys

## Future Enhancements

### Planned Features
1. **Campaign Management Dashboard**
   - View all active campaigns
   - Pause/resume campaigns
   - Performance analytics charts
   - Budget adjustment

2. **Advanced Targeting**
   - Demographic targeting
   - Behavioral targeting
   - Lookalike audiences
   - Custom audience upload

3. **Performance Analytics**
   - Detailed performance metrics
   - A/B testing capabilities
   - ROI calculations
   - Conversion tracking

4. **Budget Optimization**
   - Auto-bidding strategies
   - Budget recommendations
   - Performance-based adjustments
   - Spend alerts

### Technical Improvements
- Real-time campaign updates via WebSocket
- Advanced mock data algorithms
- Campaign scheduling
- Bulk campaign operations
- Export/reporting features

## Configuration

### Environment Variables
No additional environment variables required. The feature uses existing database configuration.

### Database Migration
Run Prisma migration to add the AdCampaign model:

```bash
npx prisma db push
```

## Troubleshooting

### Common Issues

**Modal not opening:**
- Check if post status is 'published'
- Verify button click handler is properly bound
- Check browser console for JavaScript errors

**Campaign creation fails:**
- Verify all required fields are filled
- Check API endpoint is accessible
- Validate businessId and postId exist

**Mock data not generating:**
- Check budget value is positive
- Verify duration is greater than 0
- Ensure targeting data is properly formatted

### Debug Mode
Enable debug logging by setting `DEBUG=true` in environment variables to see detailed campaign creation logs.

## Support

For issues or questions about the promotion feature:
1. Check this documentation
2. Run the test script to verify functionality
3. Check browser console for error messages
4. Verify database schema is up to date

The promotion feature provides a complete mock advertising experience for SMB users, helping them understand social media advertising concepts without real ad spend.
