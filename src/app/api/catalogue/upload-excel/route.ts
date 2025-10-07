import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import * as XLSX from 'xlsx'

const prisma = new PrismaClient()

// Helper function to detect if a cell contains base64 image data
function detectImageInCell(cellValue: any): { isImage: boolean, data?: string, type?: string, name?: string } {
  if (!cellValue || typeof cellValue !== 'string') {
    return { isImage: false }
  }
  
  // Check if it's a base64 encoded image
  const base64ImageRegex = /^data:image\/(jpeg|jpg|png|gif|webp);base64,(.+)$/i
  const match = cellValue.match(base64ImageRegex)
  
  if (match) {
    return {
      isImage: true,
      data: match[2], // Base64 data without the data:image/...;base64, prefix
      type: `image/${match[1].toLowerCase()}`,
      name: `embedded_image.${match[1].toLowerCase()}`
    }
  }
  
  // Check if it's just base64 data without the data URL prefix
  const base64Regex = /^[A-Za-z0-9+/]+=*$/
  if (cellValue.length > 100 && base64Regex.test(cellValue)) {
    // Assume it's a base64 encoded image (default to JPEG)
    return {
      isImage: true,
      data: cellValue,
      type: 'image/jpeg',
      name: 'embedded_image.jpg'
    }
  }
  
  return { isImage: false }
}

// Helper function to validate base64 image data
function validateImageData(base64Data: string): boolean {
  try {
    // Check if it's valid base64
    const buffer = Buffer.from(base64Data, 'base64')
    
    // Check minimum size (should be at least a few KB for a real image)
    if (buffer.length < 1000) {
      return false
    }
    
    // Check for common image file signatures
    const signature = buffer.toString('hex', 0, 8).toUpperCase()
    const validSignatures = [
      'FFD8FF', // JPEG
      '89504E47', // PNG
      '47494638', // GIF
      '424D', // BMP
      '52494646' // WEBP (RIFF)
    ]
    
    return validSignatures.some(sig => signature.startsWith(sig))
  } catch (error) {
    return false
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const businessId = formData.get('businessId') as string

    if (!file) {
      return NextResponse.json(
        { error: 'No file uploaded' },
        { status: 400 }
      )
    }

    if (!businessId) {
      return NextResponse.json(
        { error: 'Business ID is required' },
        { status: 400 }
      )
    }

    // Validate file type
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-excel', // .xls
      'text/csv' // .csv
    ]

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Please upload an Excel file (.xlsx, .xls) or CSV file.' },
        { status: 400 }
      )
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size too large. Maximum size is 10MB.' },
        { status: 400 }
      )
    }

    // Read the file
    const arrayBuffer = await file.arrayBuffer()
    const workbook = XLSX.read(arrayBuffer, { type: 'array' })

    // Get the first worksheet
    const sheetName = workbook.SheetNames[0]
    if (!sheetName) {
      return NextResponse.json(
        { error: 'No worksheets found in the file' },
        { status: 400 }
      )
    }

    const worksheet = workbook.Sheets[sheetName]
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 })

    if (jsonData.length < 2) {
      return NextResponse.json(
        { error: 'File must contain at least a header row and one data row' },
        { status: 400 }
      )
    }

    // Parse the data
    const headers = jsonData[0] as string[]
    const rows = jsonData.slice(1) as any[][]

    // Find column indices (case-insensitive)
    const getColumnIndex = (possibleNames: string[]) => {
      return headers.findIndex(header => 
        possibleNames.some(name => 
          header && header.toString().toLowerCase().trim() === name.toLowerCase()
        )
      )
    }

    const nameIndex = getColumnIndex(['name', 'product name', 'item name', 'title'])
    const descriptionIndex = getColumnIndex(['description', 'desc', 'details'])
    const categoryIndex = getColumnIndex(['category', 'type', 'group'])
    const priceIndex = getColumnIndex(['price', 'cost', 'amount'])
    const imageUrlIndex = getColumnIndex(['image', 'image url', 'photo', 'picture'])

    if (nameIndex === -1) {
      return NextResponse.json(
        { 
          error: 'Required column "Name" not found. Please ensure your Excel file has a column named "Name", "Product Name", "Item Name", or "Title".',
          expectedFormat: {
            requiredColumns: ['Name (required)'],
            optionalColumns: ['Description', 'Category', 'Price', 'Image URL'],
            example: 'Name | Description | Category | Price | Image URL'
          }
        },
        { status: 400 }
      )
    }

    // Process the rows
    const catalogueItems = []
    const errors = []
    const warnings = []

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i]
      const rowNumber = i + 2 // +2 because we start from row 1 (0-indexed) and skip header

      // Skip empty rows
      if (!row || row.every(cell => !cell || cell.toString().trim() === '')) {
        continue
      }

      const name = row[nameIndex]?.toString().trim()
      
      if (!name) {
        errors.push(`Row ${rowNumber}: Name is required`)
        continue
      }

      const description = descriptionIndex !== -1 ? (row[descriptionIndex]?.toString().trim() || '') : ''
      const category = categoryIndex !== -1 ? (row[categoryIndex]?.toString().trim() || '') : ''
      
      let price = 0
      if (priceIndex !== -1 && row[priceIndex] !== undefined && row[priceIndex] !== null) {
        const priceValue = row[priceIndex].toString().replace(/[^0-9.-]/g, '') // Remove currency symbols
        const parsedPrice = parseFloat(priceValue)
        if (!isNaN(parsedPrice) && parsedPrice >= 0) {
          price = parsedPrice
        } else if (priceValue) {
          errors.push(`Row ${rowNumber}: Invalid price format "${row[priceIndex]}"`)
          continue
        }
      }

      // Handle image data (URL or embedded base64)
      let imageUrl = ''
      let imageData = null
      let imageName = null
      let imageType = null

      if (imageUrlIndex !== -1 && row[imageUrlIndex]) {
        const imageValue = row[imageUrlIndex].toString().trim()
        
        // Check if it's embedded image data
        const imageDetection = detectImageInCell(imageValue)
        
        if (imageDetection.isImage) {
          // Validate the base64 image data
          if (validateImageData(imageDetection.data!)) {
            imageData = imageDetection.data
            imageName = imageDetection.name
            imageType = imageDetection.type
            warnings.push(`Row ${rowNumber}: Embedded image detected and processed for "${name}"`)
          } else {
            warnings.push(`Row ${rowNumber}: Invalid image data detected for "${name}", skipping image`)
          }
        } else if (imageValue.startsWith('http://') || imageValue.startsWith('https://')) {
          // It's a regular URL
          imageUrl = imageValue
        } else if (imageValue.length > 0) {
          warnings.push(`Row ${rowNumber}: Unrecognized image format for "${name}", expected URL or base64 data`)
        }
      }

      catalogueItems.push({
        name,
        description,
        category,
        price,
        imageUrl,
        imageData,
        imageName,
        imageType
      })
    }

    if (catalogueItems.length === 0) {
      return NextResponse.json(
        { 
          error: 'No valid items found in the file',
          details: errors.length > 0 ? errors : ['All rows appear to be empty or invalid']
        },
        { status: 400 }
      )
    }

    // Verify business exists
    const business = await prisma.business.findUnique({
      where: { id: businessId }
    })

    if (!business) {
      return NextResponse.json(
        { error: 'Business not found' },
        { status: 404 }
      )
    }

    // Save to database
    try {
      // Delete existing catalogue items for this business
      await prisma.catalogueItem.deleteMany({
        where: { businessId }
      })

      // Create new catalogue items
      const validatedItems = catalogueItems.map(item => ({
        name: item.name,
        description: item.description,
        category: item.category,
        price: item.price,
        imageUrl: item.imageUrl || null,
        imageData: item.imageData || null,
        imageName: item.imageName || null,
        imageType: item.imageType || null,
        businessId
      }))

      await prisma.catalogueItem.createMany({
        data: validatedItems
      })

      // Also update the business catalogue JSON field for backward compatibility
      await prisma.business.update({
        where: { id: businessId },
        data: {
          catalogue: JSON.stringify(catalogueItems)
        }
      })

      const embeddedImageCount = catalogueItems.filter(item => item.imageData).length
      const urlImageCount = catalogueItems.filter(item => item.imageUrl && !item.imageData).length
      
      let successMessage = `Successfully imported ${catalogueItems.length} items`
      if (embeddedImageCount > 0) {
        successMessage += ` (${embeddedImageCount} with embedded images)`
      }
      if (urlImageCount > 0) {
        successMessage += ` (${urlImageCount} with image URLs)`
      }

      return NextResponse.json({
        success: true,
        message: successMessage,
        itemCount: catalogueItems.length,
        embeddedImageCount,
        urlImageCount,
        warnings: warnings.length > 0 ? warnings : undefined
      })

    } catch (dbError) {
      console.error('Database error:', dbError)
      return NextResponse.json(
        { error: 'Failed to save items to database' },
        { status: 500 }
      )
    }

  } catch (error) {
    console.error('Error processing Excel file:', error)
    return NextResponse.json(
      { error: 'Failed to process Excel file. Please check the file format and try again.' },
      { status: 500 }
    )
  }
}
