/**
 * Debug script to identify the exact cause of catalogue internal server error
 * This will help pinpoint database, business setup, or other issues
 */

const debugCatalogueError = async () => {
  console.log('🔍 Debugging Catalogue Internal Server Error...\n')

  try {
    // Step 1: Check if the server is running
    console.log('1️⃣ Checking server connectivity...')
    try {
      const healthCheck = await fetch('http://localhost:3000/api/catalogue?businessId=test')
      console.log(`   Server response status: ${healthCheck.status}`)
      if (healthCheck.status === 400) {
        console.log('   ✅ Server is running and API is accessible')
      }
    } catch (error) {
      console.log('   ❌ Server connection failed:', error.message)
      console.log('   💡 Make sure to run: npm run dev')
      return
    }

    // Step 2: Test with a simple business ID that might exist
    console.log('\n2️⃣ Testing with potential existing business ID...')
    
    // First, let's try to get any existing businesses
    try {
      const businessResponse = await fetch('http://localhost:3000/api/business')
      const businessData = await businessResponse.json()
      console.log('   Business API response:', businessData)
    } catch (error) {
      console.log('   Business API error:', error.message)
    }

    // Step 3: Test catalogue creation with minimal data
    console.log('\n3️⃣ Testing catalogue creation with minimal valid data...')
    
    const testBusinessId = 'debug-test-business-' + Date.now()
    const minimalItem = {
      name: 'Debug Test Item',
      description: 'Test item for debugging',
      category: 'Debug',
      price: 1.00
    }

    try {
      const response = await fetch('http://localhost:3000/api/catalogue', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          businessId: testBusinessId,
          catalogueItems: [minimalItem]
        })
      })

      const responseText = await response.text()
      console.log(`   Response status: ${response.status}`)
      console.log(`   Response headers:`, Object.fromEntries(response.headers.entries()))
      console.log(`   Response body: ${responseText}`)

      if (!response.ok) {
        try {
          const errorData = JSON.parse(responseText)
          console.log('   Parsed error:', errorData)
          
          if (errorData.error === 'Business not found. Please complete your business setup first.') {
            console.log('\n🎯 ROOT CAUSE IDENTIFIED: Business not found in database')
            console.log('   This means the businessId from localStorage doesn\'t exist in the database')
            console.log('   The user needs to complete business onboarding first')
          }
        } catch (parseError) {
          console.log('   Could not parse error response as JSON')
        }
      }

    } catch (error) {
      console.log('   ❌ Request failed:', error.message)
    }

    // Step 4: Check what's in localStorage (simulate)
    console.log('\n4️⃣ Checking typical localStorage business data structure...')
    console.log('   In the browser, check these localStorage keys:')
    console.log('   - businessId: Should contain a valid business ID')
    console.log('   - businessData: Should contain business information')
    console.log('   - If these are missing or invalid, user needs to complete onboarding')

    // Step 5: Test business creation flow
    console.log('\n5️⃣ Testing business creation to fix the issue...')
    
    const testBusiness = {
      name: 'Debug Test Business',
      industry: 'Technology',
      description: 'Test business for debugging catalogue',
      socialGoals: JSON.stringify(['increase_awareness']),
      targetAudience: 'Tech professionals',
      contentTypes: JSON.stringify(['educational', 'promotional'])
    }

    try {
      const businessCreateResponse = await fetch('http://localhost:3000/api/business', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(testBusiness)
      })

      const businessResult = await businessCreateResponse.json()
      console.log(`   Business creation status: ${businessCreateResponse.status}`)
      console.log('   Business creation result:', businessResult)

      if (businessCreateResponse.ok && businessResult.business) {
        const newBusinessId = businessResult.business.id
        console.log(`   ✅ Created test business with ID: ${newBusinessId}`)
        
        // Now test catalogue with the new business
        console.log('\n6️⃣ Testing catalogue with newly created business...')
        
        const catalogueTestResponse = await fetch('http://localhost:3000/api/catalogue', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            businessId: newBusinessId,
            catalogueItems: [minimalItem]
          })
        })

        const catalogueResult = await catalogueTestResponse.json()
        console.log(`   Catalogue test status: ${catalogueTestResponse.status}`)
        console.log('   Catalogue test result:', catalogueResult)

        if (catalogueTestResponse.ok) {
          console.log('   ✅ Catalogue creation successful with valid business!')
          console.log('\n🎯 SOLUTION CONFIRMED: The issue is missing/invalid business setup')
        }
      }

    } catch (error) {
      console.log('   ❌ Business creation failed:', error.message)
    }

    // Summary and recommendations
    console.log('\n📋 DIAGNOSIS SUMMARY:')
    console.log('======================')
    console.log('The "Internal Server Error" is most likely caused by:')
    console.log('1. Missing business record in the database')
    console.log('2. Invalid businessId in localStorage')
    console.log('3. User hasn\'t completed the onboarding process')
    console.log('')
    console.log('🔧 RECOMMENDED FIXES:')
    console.log('1. Complete business onboarding at /onboard')
    console.log('2. Clear localStorage and start fresh')
    console.log('3. Check browser console for specific error details')
    console.log('4. Ensure database is properly set up and accessible')

  } catch (error) {
    console.error('❌ Debug script failed:', error)
  }
}

// Run the debug
debugCatalogueError().catch(error => {
  console.error('❌ Debug execution failed:', error)
})
