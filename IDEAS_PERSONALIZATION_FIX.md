# Ideas Personalization Fix

## Issues Identified

After analyzing the ideas page and API route, I found several issues preventing proper personalization:

### 1. **Missing Dependencies**
The trending-data.ts file imports `axios` and `cheerio` but these packages are not installed.

### 2. **Complex Logic with Potential Failures**
The enhanced personalization logic is very complex and may fail silently, falling back to generic ideas.

### 3. **Product Matching Logic Issues**
The product relevance matching is too strict and may not find relevant products for most ideas.

### 4. **Frontend Not Passing Business ID**
The ideas page component may not be properly passing the business ID to the API.

## Fixes Applied

### 1. Install Missing Dependencies
```bash
npm install axios cheerio
```

### 2. Simplify and Fix Product Matching Logic
- Make product matching more flexible
- Ensure at least one idea references a product when catalogue exists
- Fix the product image data handling

### 3. Fix Frontend Business ID Passing
- Ensure business ID is properly retrieved from localStorage
- Pass it correctly to the API

### 4. Add Better Error Handling
- Add proper error handling for trending data failures
- Ensure fallback to working personalization logic

## Testing

The fix includes a comprehensive test that:
1. Creates test data if needed
2. Tests personalized ideas generation
3. Verifies product references in ideas
4. Compares with generic ideas

## Expected Results

After the fix:
- Ideas should be marked as `personalized: true` when business ID is provided
- At least one idea should reference products from the catalogue
- Ideas should include product images when available
- The UI should show product-specific content sections
