const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function testIdeasPersonalization() {
  console.log('🧪 Testing Ideas Personalization Fix...\n')
  
  try {
    // 1. Find a user with business and catalogue data
    console.log('1. Finding user with business and catalogue data...')
    
    const users = await prisma.user.findMany({
      include: {
        businesses: true
      }
    })
    
    console.log(`Found ${users.length} users`)
    
    let testUser = null
    let testBusiness = null
    
    for (const user of users) {
      if (user.businesses && user.businesses.length > 0) {
        const business = user.businesses[0]
        // Check if business has catalogue data
        if (business.catalogue) {
          try {
            const catalogueItems = JSON.parse(business.catalogue)
            if (catalogueItems && catalogueItems.length > 0) {
              testUser = user
              testBusiness = business
              console.log(`✅ Found test user: ${user.email}`)
              console.log(`✅ Found test business: ${business.name}`)
              console.log(`✅ Found ${catalogueItems.length} catalogue items`)
              break
            }
          } catch (e) {
            console.log(`❌ Could not parse catalogue for business ${business.name}`)
          }
        }
      }
    }
    
    if (!testUser || !testBusiness) {
      console.log('❌ No user with business and catalogue found. Creating test data...')
      
      // Create test user with business and catalogue
      testUser = await prisma.user.create({
        data: {
          email: 'test-ideas@example.com',
          name: 'Test Ideas User',
          emailVerified: new Date()
        }
      })
      
      const testCatalogue = [
        {
          id: 'test-product-1',
          name: 'Premium Coffee Blend',
          description: 'Our signature coffee blend made from the finest beans',
          category: 'Beverages',
          price: 15.99,
          imageUrl: null,
          imageData: null
        },
        {
          id: 'test-product-2',
          name: 'Artisan Pastry',
          description: 'Freshly baked pastries made daily',
          category: 'Food',
          price: 4.50,
          imageUrl: null,
          imageData: null
        },
        {
          id: 'test-product-3',
          name: 'Organic Tea Selection',
          description: 'A variety of organic teas from around the world',
          category: 'Beverages',
          price: 12.99,
          imageUrl: null,
          imageData: null
        }
      ]
      
      testBusiness = await prisma.business.create({
        data: {
          userId: testUser.id,
          name: 'Test Coffee Shop',
          industry: 'Restaurant/Food Service',
          description: 'A cozy coffee shop serving premium coffee and pastries',
          targetAudience: 'Coffee lovers, professionals, students',
          socialGoals: JSON.stringify(['Build community', 'Increase brand awareness']),
          contentTypes: JSON.stringify(['Behind-the-scenes', 'Product highlights']),
          catalogue: JSON.stringify(testCatalogue)
        }
      })
      
      console.log(`✅ Created test user: ${testUser.email}`)
      console.log(`✅ Created test business: ${testBusiness.name}`)
      console.log(`✅ Created ${testCatalogue.length} catalogue items`)
    }
    
    // 2. Test the ideas API with business ID
    console.log('\n2. Testing ideas API with business ID...')
    
    const response = await fetch('http://localhost:3000/api/ai/ideas', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        category: 'restaurant',
        businessId: testBusiness.id
      })
    })
    
    const data = await response.json()
    
    console.log('Response status:', response.status)
    console.log('Response data:', JSON.stringify(data, null, 2))
    
    if (response.ok) {
      console.log('✅ Ideas API responded successfully')
      
      if (data.personalized) {
        console.log('✅ Ideas are marked as personalized')
      } else {
        console.log('❌ Ideas are NOT marked as personalized')
      }
      
      if (data.ideas && data.ideas.length > 0) {
        console.log(`✅ Generated ${data.ideas.length} ideas`)
        
        // Check if any ideas reference products from catalogue
        let productReferencesFound = 0
        const catalogueItems = JSON.parse(testBusiness.catalogue)
        
        data.ideas.forEach((idea, index) => {
          console.log(`\nIdea ${index + 1}:`)
          console.log(`Title: ${idea.title}`)
          console.log(`Type: ${idea.type || 'generic'}`)
          console.log(`Has productId: ${idea.productId ? 'Yes' : 'No'}`)
          console.log(`Has productImage: ${idea.productImage ? 'Yes' : 'No'}`)
          
          // Check if idea mentions any catalogue products
          catalogueItems.forEach(product => {
            if (idea.title.toLowerCase().includes(product.name.toLowerCase()) ||
                idea.caption.toLowerCase().includes(product.name.toLowerCase())) {
              productReferencesFound++
              console.log(`✅ References product: ${product.name}`)
            }
          })
        })
        
        if (productReferencesFound > 0) {
          console.log(`\n✅ Found ${productReferencesFound} product references in ideas`)
        } else {
          console.log('\n❌ No product references found in ideas')
        }
        
      } else {
        console.log('❌ No ideas generated')
      }
      
    } else {
      console.log('❌ Ideas API failed:', data.error)
    }
    
    // 3. Test without business ID (should be generic)
    console.log('\n3. Testing ideas API without business ID (should be generic)...')
    
    const genericResponse = await fetch('http://localhost:3000/api/ai/ideas', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        category: 'restaurant'
      })
    })
    
    const genericData = await genericResponse.json()
    
    if (genericResponse.ok) {
      console.log('✅ Generic ideas API responded successfully')
      console.log(`Personalized: ${genericData.personalized}`)
      console.log(`Ideas count: ${genericData.ideas?.length || 0}`)
    } else {
      console.log('❌ Generic ideas API failed:', genericData.error)
    }
    
    console.log('\n🎉 Ideas personalization test completed!')
    
  } catch (error) {
    console.error('❌ Test failed:', error)
  } finally {
    await prisma.$disconnect()
  }
}

// Run the test
testIdeasPersonalization().catch(console.error)
