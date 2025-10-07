const fetch = require('node-fetch')

async function testApiEndpoint() {
  try {
    console.log('=== TESTING POSTS API ENDPOINT ===\n')
    
    // Test the API endpoint that the dashboard calls
    const userId = 'cmggrd8jz0000s1zg16lc44wj' // Current user ID
    const apiUrl = `http://localhost:3000/api/posts?userId=${userId}&limit=5`
    
    console.log(`Testing API URL: ${apiUrl}`)
    
    const response = await fetch(apiUrl)
    const data = await response.json()
    
    console.log('Response status:', response.status)
    console.log('Response data:', JSON.stringify(data, null, 2))
    
    if (data.posts) {
      console.log(`\nFound ${data.posts.length} posts from API`)
      data.posts.forEach((post, index) => {
        console.log(`\n${index + 1}. "${post.title}"`)
        console.log(`   Status: ${post.status}`)
        console.log(`   Analytics: ${post.impressions} impressions, ${post.likes} likes, ${post.comments} comments`)
      })
    }
    
  } catch (error) {
    console.error('Error testing API endpoint:', error.message)
    console.log('\nNote: This test requires the Next.js server to be running.')
    console.log('Please run "npm run dev" in another terminal first.')
  }
}

testApiEndpoint()
