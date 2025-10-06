import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import * as XLSX from 'xlsx'

const prisma = new PrismaClient()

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
      const imageUrl = imageUrlIndex !== -1 ? (row[imageUrlIndex]?.toString().trim() || '') : ''
      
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

      catalogueItems.push({
        name,
        description,
        category,
        price,
        imageUrl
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
        imageUrl: item.imageUrl,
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

      return NextResponse.json({
        success: true,
        message: `Successfully imported ${catalogueItems.length} items`,
        itemCount: catalogueItems.length,
        warnings: errors.length > 0 ? errors : undefined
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
