# Catalogue Internal Server Error - Complete Fix

## Problem
Users are still getting "Internal Server Error: Please try again" when trying to save new items in the catalogue, despite frontend improvements.

## Root Cause Analysis
The issue is most likely caused by one of these scenarios:

1. **Missing Business Record**: The businessId stored in localStorage doesn't exist in the database
2. **Database Connection Issues**: Prisma client cannot connect to the database
3. **Invalid Business Data**: The business record exists but has invalid foreign key relationships
4. **Database Schema Issues**: Missing tables or incorrect schema setup

## Diagnostic Steps

### Step 1: Run the Debug Script
```bash
node debug-catalogue-error.js
```

This will help identify the exact cause of the error.

### Step 2: Check Browser Console
1. Open browser developer tools (F12)
2. Go to Console tab
3. Try to add a catalogue item
4. Look for detailed error messages

### Step 3: Check Server Logs
1. Look at the terminal where `npm run dev` is running
2. Check for detailed error messages when the catalogue save fails
3. Look for Prisma/database connection errors

## Solutions

### Solution 1: Business Setup Issue (Most Common)

If the error is "Business not found", the user needs to complete business onboarding:

1. **Clear localStorage** (in browser console):
   ```javascript
   localStorage.clear()
   ```

2. **Go to onboarding page**:
   ```
   http://localhost:3000/onboard
   ```

3. **Complete the business setup form**

4. **Try adding catalogue items again**

### Solution 2: Database Connection Issues

If you see database connection errors:

1. **Check if database file exists**:
   ```bash
   ls -la smb-social-assistant/prisma/dev.db
   ```

2. **Reset the database**:
   ```bash
   cd smb-social-assistant
   npx prisma db push --force-reset
   npx prisma generate
   ```

3. **Restart the development server**:
   ```bash
   npm run dev
   ```

### Solution 3: Schema Issues

If there are schema-related errors:

1. **Update the database schema**:
   ```bash
   cd smb-social-assistant
   npx prisma db push
   npx prisma generate
   ```

2. **Check if all tables exist**:
   ```bash
   npx prisma studio
   ```
   This opens a GUI to view your database tables.

### Solution 4: Create Test Business (For Testing)

If you need to create a test business for debugging:

```bash
node -e "
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function createTestBusiness() {
  try {
    const business = await prisma.business.create({
      data: {
        name: 'Test Business',
        industry: 'Technology',
        description: 'Test business for debugging',
        socialGoals: JSON.stringify(['increase_awareness']),
        targetAudience: 'General',
        contentTypes: JSON.stringify(['educational']),
        userId: 'test-user-id'
      }
    });
    console.log('Created test business:', business.id);
    console.log('Set this in localStorage as businessId');
  } catch (error) {
    console.error('Error creating business:', error);
  } finally {
    await prisma.\$disconnect();
  }
}

createTestBusiness();
"
```

## Enhanced Error Handling

The API now provides more detailed error information:

### Frontend Error Display
The catalogue page now shows specific error messages:
- "Business setup required" → Redirects to onboarding
- "Invalid business data" → Suggests page refresh
- "Network error" → Suggests checking connection
- "Database connection error" → Server-side issue

### Server-Side Logging
The API now logs detailed error information:
- Error message and stack trace
- Specific Prisma error types
- Database connection status
- Business lookup results

## Testing the Fix

### 1. Test with Valid Business
```bash
# Run the debug script
node debug-catalogue-error.js

# This will create a test business and verify catalogue functionality
```

### 2. Test Error Scenarios
```bash
# Test the comprehensive error handling
node test-catalogue-error-fix.js
```

### 3. Manual Browser Testing
1. Clear localStorage: `localStorage.clear()`
2. Go to `/onboard` and complete setup
3. Go to `/dashboard/catalogue`
4. Try adding a new item
5. Verify success message appears

## Prevention

To prevent this issue in the future:

### 1. Proper Onboarding Flow
- Ensure users complete business setup before accessing catalogue
- Add validation checks in dashboard layout
- Provide clear navigation to onboarding when needed

### 2. Better Error Handling
- Always check for business data before API calls
- Provide specific, actionable error messages
- Include fallback mechanisms for data recovery

### 3. Database Maintenance
- Regular database backups
- Schema migration procedures
- Connection health checks

## Quick Fix Commands

If you're experiencing this issue right now:

```bash
# 1. Clear any corrupted data
cd smb-social-assistant
rm -f prisma/dev.db

# 2. Recreate database
npx prisma db push
npx prisma generate

# 3. Restart server
npm run dev

# 4. In browser: Clear localStorage and complete onboarding
# localStorage.clear() in browser console
# Go to http://localhost:3000/onboard
```

## Verification

After applying the fix:

1. ✅ Catalogue items save successfully
2. ✅ Specific error messages appear for different issues
3. ✅ Users are guided to complete business setup when needed
4. ✅ Database errors are properly logged and handled
5. ✅ Network issues provide helpful guidance

## Support

If the issue persists after trying these solutions:

1. Run `node debug-catalogue-error.js` and share the output
2. Check browser console for error messages
3. Check server terminal for detailed error logs
4. Verify database file exists and is accessible
5. Ensure all dependencies are properly installed

The enhanced error handling will now provide specific guidance for each type of issue, making it much easier to identify and resolve problems.
