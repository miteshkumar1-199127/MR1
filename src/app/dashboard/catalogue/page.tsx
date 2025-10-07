'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'

interface CatalogueItem {
  id?: string
  name: string
  description: string
  category: string
  price?: number
  imageUrl?: string
  imageData?: string
  imageName?: string
  imageType?: string
}

interface ExcelUploadModalProps {
  isOpen: boolean
  onClose: () => void
  onUpload: (file: File) => void
  uploading: boolean
}

export default function CataloguePage() {
  const [catalogueItems, setCatalogueItems] = useState<CatalogueItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [businessId, setBusinessId] = useState<string | null>(null)
  const [businessName, setBusinessName] = useState<string>('')
  const [editingItem, setEditingItem] = useState<CatalogueItem | null>(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [showExcelModal, setShowExcelModal] = useState(false)
  const [excelUploading, setExcelUploading] = useState(false)

  // Fetch business data and catalogue on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get business ID from localStorage
        const storedBusinessId = localStorage.getItem('businessId')
        const storedBusinessData = localStorage.getItem('businessData')
        
        if (storedBusinessId && storedBusinessData) {
          setBusinessId(storedBusinessId)
          const businessData = JSON.parse(storedBusinessData)
          setBusinessName(businessData.name || '')
          
          // First try to fetch from the catalogueItem table (new approach)
          try {
            const response = await fetch(`/api/catalogue?businessId=${storedBusinessId}`)
            if (response.ok) {
              const data = await response.json()
              if (data.catalogueItems && data.catalogueItems.length > 0) {
                setCatalogueItems(data.catalogueItems)
              } else {
                // Fallback to business.catalogue field (old approach)
                if (businessData.catalogue) {
                  try {
                    const items = JSON.parse(businessData.catalogue)
                    setCatalogueItems(items || [])
                  } catch (error) {
                    console.error('Error parsing catalogue:', error)
                    setCatalogueItems([])
                  }
                }
              }
            } else {
              // Fallback to business.catalogue field
              if (businessData.catalogue) {
                try {
                  const items = JSON.parse(businessData.catalogue)
                  setCatalogueItems(items || [])
                } catch (error) {
                  console.error('Error parsing catalogue:', error)
                  setCatalogueItems([])
                }
              }
            }
          } catch (fetchError) {
            console.error('Error fetching catalogue items:', fetchError)
            // Fallback to business.catalogue field
            if (businessData.catalogue) {
              try {
                const items = JSON.parse(businessData.catalogue)
                setCatalogueItems(items || [])
              } catch (error) {
                console.error('Error parsing catalogue:', error)
                setCatalogueItems([])
              }
            }
          }
        } else {
          console.warn('No business data found in localStorage')
          // Redirect to onboarding after a short delay to show the message
          setTimeout(() => {
            if (typeof window !== 'undefined') {
              window.location.href = '/onboard'
            }
          }, 3000)
        }
      } catch (error) {
        console.error('Error fetching business data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const addNewItem = () => {
    setEditingItem({ name: '', description: '', category: '', price: undefined })
    setShowAddForm(true)
  }

  const editItem = (item: CatalogueItem, index: number) => {
    setEditingItem({ ...item, id: index.toString() })
    setShowAddForm(true)
  }

  const deleteItem = async (index: number) => {
    if (confirm('Are you sure you want to delete this item?')) {
      const updatedItems = catalogueItems.filter((_, i) => i !== index)
      setCatalogueItems(updatedItems)
      await saveCatalogue(updatedItems)
    }
  }

  const saveItem = async (item: CatalogueItem) => {
    let updatedItems: CatalogueItem[]
    
    if (item.id !== undefined) {
      // Editing existing item
      const index = parseInt(item.id)
      updatedItems = catalogueItems.map((existingItem, i) => 
        i === index ? { 
          name: item.name, 
          description: item.description, 
          category: item.category, 
          price: item.price, 
          imageUrl: item.imageUrl,
          imageData: item.imageData,
          imageName: item.imageName,
          imageType: item.imageType
        } : existingItem
      )
    } else {
      // Adding new item
      updatedItems = [...catalogueItems, { 
        name: item.name, 
        description: item.description, 
        category: item.category, 
        price: item.price, 
        imageUrl: item.imageUrl,
        imageData: item.imageData,
        imageName: item.imageName,
        imageType: item.imageType
      }]
    }
    
    setCatalogueItems(updatedItems)
    await saveCatalogue(updatedItems)
    setShowAddForm(false)
    setEditingItem(null)
  }

  const saveCatalogue = async (items: CatalogueItem[]) => {
    if (!businessId) {
      console.error('No business ID available for saving catalogue')
      alert('Unable to save catalogue: Business setup required. Please complete your business setup first.')
      return
    }

    setSaving(true)
    try {
      // Validate items before sending
      const validationErrors: string[] = []
      items.forEach((item, index) => {
        if (!item.name || item.name.trim() === '') {
          validationErrors.push(`Item ${index + 1}: Name is required`)
        }
        if (item.price !== undefined && item.price !== null && (isNaN(Number(item.price)) || Number(item.price) < 0)) {
          validationErrors.push(`Item ${index + 1}: Price must be a valid positive number`)
        }
      })

      if (validationErrors.length > 0) {
        alert('Validation errors:\n' + validationErrors.join('\n'))
        return
      }

      // Clean the items data before sending
      const cleanedItems = items.map(item => ({
        name: item.name.trim(),
        description: item.description || '',
        category: item.category || '',
        price: item.price && !isNaN(Number(item.price)) ? Number(item.price) : 0,
        imageUrl: item.imageUrl || '',
        imageData: item.imageData || null,
        imageName: item.imageName || null,
        imageType: item.imageType || null
      }))

      console.log('Saving catalogue with business ID:', businessId)
      console.log('Items to save:', cleanedItems.length)

      const response = await fetch('/api/catalogue', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ businessId, catalogueItems: cleanedItems })
      })

      const responseData = await response.json()

      if (response.ok) {
        // Update localStorage
        const storedBusinessData = localStorage.getItem('businessData')
        if (storedBusinessData) {
          const businessData = JSON.parse(storedBusinessData)
          businessData.catalogue = JSON.stringify(cleanedItems)
          localStorage.setItem('businessData', JSON.stringify(businessData))
        }
        console.log('Catalogue saved successfully:', responseData.message)
        
        // Show success message
        if (cleanedItems.length === 1) {
          alert('Item saved successfully!')
        } else {
          alert(`${cleanedItems.length} items saved successfully!`)
        }
      } else {
        console.error('API Error:', responseData)
        
        // Provide more specific error messages
        let errorMessage = 'Error saving catalogue'
        if (responseData.error) {
          if (responseData.error.includes('Business ID is required')) {
            errorMessage = 'Business setup required. Please complete your business setup first.'
          } else if (responseData.error.includes('Foreign key constraint')) {
            errorMessage = 'Invalid business data. Please refresh the page and try again.'
          } else if (responseData.error.includes('Business not found')) {
            errorMessage = 'Business not found. Please complete your business setup first.'
          } else {
            errorMessage = `Error: ${responseData.error}`
          }
        }
        
        alert(errorMessage)
        
        // If business not found, redirect to onboarding
        if (responseData.error && (responseData.error.includes('Business not found') || responseData.error.includes('Business ID is required'))) {
          setTimeout(() => {
            if (typeof window !== 'undefined') {
              window.location.href = '/onboard'
            }
          }, 2000)
        }
      }
    } catch (error) {
      console.error('Error saving catalogue:', error)
      
      // Check if it's a network error
      if (error instanceof TypeError && error.message.includes('fetch')) {
        alert('Network error: Please check your internet connection and try again.')
      } else {
        alert('Unexpected error saving catalogue. Please try again or refresh the page.')
      }
    } finally {
      setSaving(false)
    }
  }

  const cancelEdit = () => {
    setShowAddForm(false)
    setEditingItem(null)
  }

  const handleExcelUpload = async (file: File) => {
    if (!businessId) return

    setExcelUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('businessId', businessId)

      const response = await fetch('/api/catalogue/upload-excel', {
        method: 'POST',
        body: formData
      })

      const result = await response.json()

      if (response.ok) {
        // Refresh the catalogue items
        const catalogueResponse = await fetch(`/api/catalogue?businessId=${businessId}`)
        if (catalogueResponse.ok) {
          const data = await catalogueResponse.json()
          setCatalogueItems(data.catalogueItems || [])
        }

        // Update localStorage
        const storedBusinessData = localStorage.getItem('businessData')
        if (storedBusinessData) {
          const businessData = JSON.parse(storedBusinessData)
          const catalogueResponse = await fetch(`/api/catalogue?businessId=${businessId}`)
          if (catalogueResponse.ok) {
            const catalogueData = await catalogueResponse.json()
            businessData.catalogue = JSON.stringify(catalogueData.catalogueItems || [])
            localStorage.setItem('businessData', JSON.stringify(businessData))
          }
        }

        alert(`Success! ${result.message}${result.warnings ? '\n\nWarnings:\n' + result.warnings.join('\n') : ''}`)
        setShowExcelModal(false)
      } else {
        if (result.expectedFormat) {
          alert(`Error: ${result.error}\n\nExpected format:\nRequired: ${result.expectedFormat.requiredColumns.join(', ')}\nOptional: ${result.expectedFormat.optionalColumns.join(', ')}\n\nExample: ${result.expectedFormat.example}`)
        } else if (result.details) {
          alert(`Error: ${result.error}\n\nDetails:\n${result.details.join('\n')}`)
        } else {
          alert(`Error: ${result.error}`)
        }
      }
    } catch (error) {
      console.error('Error uploading Excel file:', error)
      alert('Error uploading file. Please try again.')
    } finally {
      setExcelUploading(false)
    }
  }

  const downloadTemplate = () => {
    // Create a sample Excel template
    const templateData = [
      ['Name', 'Description', 'Category', 'Price', 'Image URL'],
      ['Margherita Pizza', 'Classic pizza with tomato sauce, mozzarella, and basil', 'Food', '12.99', ''],
      ['Web Design Service', 'Professional website design and development', 'Service', '500.00', ''],
      ['Coffee Mug', 'Ceramic coffee mug with company logo', 'Product', '15.99', 'https://example.com/mug.jpg']
    ]

    // Convert to CSV format for download
    const csvContent = templateData.map(row => 
      row.map(cell => `"${cell}"`).join(',')
    ).join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'catalogue-template.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="px-4 py-6 sm:px-0">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading catalogue...</p>
          </div>
        </div>
      </div>
    )
  }

  // Show error message if no business data is found
  if (!businessId) {
    return (
      <div className="px-4 py-6 sm:px-0">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-12">
            <div className="text-6xl mb-6">🏪</div>
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Business Setup Required</h1>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              To manage your product catalogue, you need to complete your business setup first. 
              This helps us provide personalized AI content suggestions.
            </p>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 max-w-md mx-auto">
              <div className="flex items-center gap-2">
                <div className="text-yellow-600">⚠️</div>
                <p className="text-sm text-yellow-800">
                  Redirecting to business setup in a few seconds...
                </p>
              </div>
            </div>
            <Button 
              onClick={() => window.location.href = '/onboard'}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Complete Business Setup
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Product & Service Catalogue</h1>
          <p className="text-gray-600 mt-2">
            Manage your products and services to get personalized AI content suggestions.
          </p>
          {businessName && (
            <div className="mt-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="text-green-600">🏪</div>
                <div>
                  <p className="text-sm font-medium text-green-900">
                    Catalogue for {businessName}
                  </p>
                  <p className="text-xs text-green-700">
                    Add your products/services to get personalized content suggestions
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Add/Edit Form */}
        {showAddForm && editingItem && (
          <div className="bg-white shadow rounded-lg p-6 mb-8">
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              {editingItem.id !== undefined ? 'Edit Item' : 'Add New Item'}
            </h2>
            
            <ItemForm
              item={editingItem}
              onSave={saveItem}
              onCancel={cancelEdit}
              saving={saving}
            />
          </div>
        )}

        {/* Catalogue Items */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-medium text-gray-900">
                Your Catalogue ({catalogueItems.length} items)
              </h2>
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => setShowExcelModal(true)} 
                  disabled={showAddForm || excelUploading}
                  className="bg-green-50 hover:bg-green-100 text-green-700 border-green-200"
                >
                  📊 Upload Excel
                </Button>
                <Button onClick={addNewItem} disabled={showAddForm}>
                  + Add Item
                </Button>
              </div>
            </div>
          </div>

          {catalogueItems.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-6">📦</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Ready to Build Your Catalogue?</h3>
              <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
                Add your products and services to unlock personalized AI content suggestions that will make your social media posts more engaging and relevant to your audience.
              </p>
              
              {/* Two Options with Visual Emphasis */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-8">
                {/* Excel Upload Option - Emphasized */}
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6 hover:shadow-lg transition-all">
                  <div className="text-4xl mb-4">📊</div>
                  <h4 className="text-xl font-bold text-green-900 mb-3">Bulk Upload (Recommended)</h4>
                  <p className="text-green-700 mb-4 text-sm">
                    Perfect for businesses with multiple products/services. Upload 10, 50, or 100+ items in seconds!
                  </p>
                  <div className="space-y-2 text-sm text-green-600 mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-green-500">✓</span>
                      <span>Save hours of manual entry</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-green-500">✓</span>
                      <span>Free template provided</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-green-500">✓</span>
                      <span>Excel, CSV files supported</span>
                    </div>
                  </div>
                  <Button 
                    onClick={() => setShowExcelModal(true)}
                    className="w-full bg-green-600 hover:bg-green-700 text-white"
                  >
                    📊 Upload Excel File
                  </Button>
                </div>

                {/* Manual Entry Option */}
                <div className="bg-gray-50 border-2 border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all">
                  <div className="text-4xl mb-4">✏️</div>
                  <h4 className="text-xl font-bold text-gray-900 mb-3">Add Manually</h4>
                  <p className="text-gray-600 mb-4 text-sm">
                    Great for getting started or if you have just a few items to add.
                  </p>
                  <div className="space-y-2 text-sm text-gray-500 mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400">✓</span>
                      <span>Add one item at a time</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400">✓</span>
                      <span>Full control over each entry</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400">✓</span>
                      <span>Image upload supported</span>
                    </div>
                  </div>
                  <Button 
                    onClick={addNewItem}
                    variant="outline"
                    className="w-full"
                  >
                    ✏️ Add Your First Item
                  </Button>
                </div>
              </div>

              {/* Success Stories / Social Proof */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-2xl mx-auto">
                <div className="flex items-start gap-3">
                  <div className="text-blue-600 text-xl">💡</div>
                  <div className="text-left">
                    <h4 className="font-semibold text-blue-900 mb-1">Why Add Your Catalogue?</h4>
                    <p className="text-sm text-blue-700">
                      Our AI will create personalized social media content featuring your specific products and services, 
                      helping you showcase what makes your business unique and driving more engagement from your target audience.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {catalogueItems.map((item, index) => (
                <div key={index} className="p-6">
                  <div className="flex gap-4">
                    {/* Product Image */}
                    {(item.imageUrl || item.imageData) ? (
                      <div className="flex-shrink-0">
                        <img
                          src={item.imageData ? `data:${item.imageType || 'image/jpeg'};base64,${item.imageData}` : item.imageUrl}
                          alt={item.name}
                          className="w-20 h-20 object-cover rounded-lg border border-gray-300"
                          onError={(e) => {
                            // Fallback to placeholder if image fails to load
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            const placeholder = target.nextElementSibling as HTMLElement;
                            if (placeholder) placeholder.style.display = 'flex';
                          }}
                        />
                        <div className="flex-shrink-0 w-20 h-20 bg-gray-100 rounded-lg border border-gray-300 items-center justify-center" style={{ display: 'none' }}>
                          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      </div>
                    ) : (
                      <div className="flex-shrink-0 w-20 h-20 bg-gray-100 rounded-lg border border-gray-300 flex items-center justify-center">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                    
                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="text-lg font-medium text-gray-900">{item.name}</h3>
                          {item.category && (
                            <span className="inline-block px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full mt-1">
                              {item.category}
                            </span>
                          )}
                          {item.description && (
                            <p className="text-gray-600 mt-2">{item.description}</p>
                          )}
                          {item.price && (
                            <p className="text-lg font-semibold text-green-600 mt-2">
                              ${item.price.toFixed(2)}
                            </p>
                          )}
                        </div>
                        <div className="flex gap-2 ml-4">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => editItem(item, index)}
                            disabled={showAddForm}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => deleteItem(index)}
                            disabled={showAddForm}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            Delete
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Excel Upload Modal */}
        {showExcelModal && (
          <ExcelUploadModal
            isOpen={showExcelModal}
            onClose={() => setShowExcelModal(false)}
            onUpload={handleExcelUpload}
            uploading={excelUploading}
          />
        )}

        {catalogueItems.length > 0 && (
          <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start gap-3">
              <div className="text-blue-600 text-xl">💡</div>
              <div>
                <h3 className="text-sm font-medium text-blue-900">Personalization Tip</h3>
                <p className="text-sm text-blue-700 mt-1">
                  Your AI content suggestions will now feature these specific products and services, 
                  making your social media posts more relevant and engaging for your audience.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// Excel Upload Modal Component
function ExcelUploadModal({ isOpen, onClose, onUpload, uploading }: ExcelUploadModalProps) {
  const [dragActive, setDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0]
      if (isValidFile(file)) {
        setSelectedFile(file)
      }
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      if (isValidFile(file)) {
        setSelectedFile(file)
      }
    }
  }

  const isValidFile = (file: File) => {
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv'
    ]
    
    if (!allowedTypes.includes(file.type)) {
      alert('Please select an Excel file (.xlsx, .xls) or CSV file.')
      return false
    }
    
    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB.')
      return false
    }
    
    return true
  }

  const handleUpload = () => {
    if (selectedFile) {
      onUpload(selectedFile)
    }
  }

  const downloadTemplate = () => {
    const templateData = [
      ['Name', 'Description', 'Category', 'Price', 'Image URL'],
      ['Margherita Pizza', 'Classic pizza with tomato sauce, mozzarella, and basil', 'Food', '12.99', ''],
      ['Web Design Service', 'Professional website design and development', 'Service', '500.00', ''],
      ['Coffee Mug', 'Ceramic coffee mug with company logo', 'Product', '15.99', 'https://example.com/mug.jpg']
    ]

    const csvContent = templateData.map(row => 
      row.map(cell => `"${cell}"`).join(',')
    ).join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'catalogue-template.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Upload Excel Inventory</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
              disabled={uploading}
            >
              ×
            </button>
          </div>

          {/* Enhanced Format Guide with Better CX */}
          <div className="mb-6 space-y-4">
            {/* Quick Start Guide */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-green-900 mb-3 flex items-center gap-2">
                🚀 Quick Start - 3 Easy Steps
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="flex items-start gap-3">
                  <div className="bg-green-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">1</div>
                  <div>
                    <p className="font-medium text-green-800">Download Template</p>
                    <p className="text-green-700">Get our pre-formatted Excel file</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="bg-green-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">2</div>
                  <div>
                    <p className="font-medium text-green-800">Fill Your Data</p>
                    <p className="text-green-700">Add your products/services</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="bg-green-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">3</div>
                  <div>
                    <p className="font-medium text-green-800">Upload & Done!</p>
                    <p className="text-green-700">Drag & drop your file here</p>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex gap-3">
                <Button
                  onClick={downloadTemplate}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  📥 Download Template (Recommended)
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    const element = document.getElementById('format-details')
                    element?.scrollIntoView({ behavior: 'smooth' })
                  }}
                  className="text-green-700 border-green-300 hover:bg-green-100"
                >
                  📋 View Format Details
                </Button>
              </div>
            </div>

            {/* Detailed Format Guide */}
            <div id="format-details" className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-blue-900 mb-3 flex items-center gap-2">
                📋 File Format Requirements
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="font-medium text-blue-800 mb-1">Required Columns (must be present):</p>
                  <div className="bg-white rounded p-2 font-mono text-xs border">
                    Name | Description | Category | Price
                  </div>
                </div>
                <div>
                  <p className="font-medium text-blue-800 mb-1">Optional Column:</p>
                  <div className="bg-white rounded p-2 font-mono text-xs border">
                    Image URL (supports URLs or embedded base64 images)
                  </div>
                </div>
                <div>
                  <p className="font-medium text-blue-800 mb-1">Example Row:</p>
                  <div className="bg-white rounded p-2 font-mono text-xs border">
                    "Margherita Pizza" | "Classic pizza with tomato sauce" | "Food" | "12.99" | "https://example.com/pizza.jpg"
                  </div>
                </div>
                <div className="bg-green-50 border border-green-200 rounded p-3 mb-2">
                  <p className="text-green-800 text-xs">
                    <strong>🖼️ NEW: Embedded Images Supported!</strong> You can now paste base64 image data directly into the Image URL column instead of using URLs. This allows you to embed images directly in your Excel file.
                  </p>
                </div>
                <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                  <p className="text-yellow-800 text-xs">
                    <strong>💡 Tips:</strong> Use Excel (.xlsx), CSV files. Price should be numbers only. 
                    Image column supports both URLs (https://...) and embedded base64 data (data:image/jpeg;base64,... or just the base64 string).
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* File Upload Area */}
          <div className="mb-6">
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive 
                  ? 'border-blue-400 bg-blue-50' 
                  : selectedFile 
                    ? 'border-green-400 bg-green-50' 
                    : 'border-gray-300 hover:border-gray-400'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              {selectedFile ? (
                <div className="space-y-3">
                  <div className="text-4xl">✅</div>
                  <div>
                    <p className="text-lg font-medium text-green-900">{selectedFile.name}</p>
                    <p className="text-sm text-green-700">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB • Ready to upload
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => setSelectedFile(null)}
                    className="text-gray-600"
                  >
                    Choose Different File
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-4xl">📁</div>
                  <div>
                    <p className="text-lg font-medium text-gray-900">
                      Drag & drop your Excel file here
                    </p>
                    <p className="text-sm text-gray-600">or click to browse</p>
                  </div>
                  <input
                    type="file"
                    onChange={handleFileSelect}
                    accept=".xlsx,.xls,.csv"
                    className="hidden"
                    id="file-upload"
                  />
                  <label htmlFor="file-upload">
                    <Button variant="outline" className="cursor-pointer">
                      Choose File
                    </Button>
                  </label>
                  <p className="text-xs text-gray-500">
                    Supports Excel (.xlsx, .xls) and CSV files up to 10MB
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={uploading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpload}
              disabled={!selectedFile || uploading}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {uploading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Uploading...
                </>
              ) : (
                'Upload Catalogue'
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

// Item Form Component
interface ItemFormProps {
  item: CatalogueItem
  onSave: (item: CatalogueItem) => void
  onCancel: () => void
  saving: boolean
}

function ItemForm({ item, onSave, onCancel, saving }: ItemFormProps) {
  const [formData, setFormData] = useState<CatalogueItem>(item)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [uploadMethod, setUploadMethod] = useState<'url' | 'file'>('url')

  // Initialize image preview if item has existing image
  useEffect(() => {
    if (item.imageData) {
      setImagePreview(`data:${item.imageType || 'image/jpeg'};base64,${item.imageData}`)
      setUploadMethod('file')
    } else if (item.imageUrl) {
      setImagePreview(item.imageUrl)
      setUploadMethod('url')
    }
  }, [item])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name.trim()) {
      alert('Please enter a product/service name')
      return
    }

    // Handle file upload if a file is selected
    if (selectedFile) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        const base64Data = result.split(',')[1] // Remove data:image/...;base64, prefix
        
        const updatedFormData = {
          ...formData,
          imageData: base64Data,
          imageName: selectedFile.name,
          imageType: selectedFile.type,
          imageUrl: '' // Clear URL when using file upload
        }
        onSave(updatedFormData)
      }
      reader.readAsDataURL(selectedFile)
    } else {
      // Clear image data if using URL method or no image
      const updatedFormData = {
        ...formData,
        imageData: uploadMethod === 'url' ? undefined : formData.imageData,
        imageName: uploadMethod === 'url' ? undefined : formData.imageName,
        imageType: uploadMethod === 'url' ? undefined : formData.imageType
      }
      onSave(updatedFormData)
    }
  }

  const handleChange = (field: keyof CatalogueItem, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file')
        return
      }
      
      // Validate file size (max 1MB for database compatibility)
      if (file.size > 1 * 1024 * 1024) {
        alert('Image size must be less than 1MB for database storage. Please compress your image or use an image URL instead.')
        return
      }

      setSelectedFile(file)
      
      // Create preview
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        // Check if the base64 result is too large
        if (result && result.length > 1000000) {
          alert('Image data is too large for database storage. Please use a smaller image or an image URL instead.')
          setSelectedFile(null)
          setImagePreview(null)
          return
        }
        setImagePreview(result)
      }
      reader.readAsDataURL(file)
      
      // Clear URL when file is selected
      setFormData(prev => ({ ...prev, imageUrl: '' }))
    }
  }

  const handleUrlChange = (url: string) => {
    handleChange('imageUrl', url)
    if (url) {
      setImagePreview(url)
      setSelectedFile(null) // Clear file when URL is entered
      // Clear file-related data
      setFormData(prev => ({ 
        ...prev, 
        imageData: undefined,
        imageName: undefined,
        imageType: undefined
      }))
    } else {
      setImagePreview(null)
    }
  }

  const clearImage = () => {
    setSelectedFile(null)
    setImagePreview(null)
    setFormData(prev => ({ 
      ...prev, 
      imageUrl: '',
      imageData: undefined,
      imageName: undefined,
      imageType: undefined
    }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Name *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Margherita Pizza, Web Design Service"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category
          </label>
          <input
            type="text"
            value={formData.category}
            onChange={(e) => handleChange('category', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Food, Service, Product"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => handleChange('description', e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Describe your product or service..."
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Price ($)
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={formData.price || ''}
            onChange={(e) => handleChange('price', parseFloat(e.target.value) || 0)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0.00"
          />
        </div>
      </div>

      {/* Image Upload Section */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Product Image (optional)
        </label>
        
        {/* Upload Method Toggle */}
        <div className="flex gap-4 mb-4">
          <label className="flex items-center">
            <input
              type="radio"
              name="uploadMethod"
              value="file"
              checked={uploadMethod === 'file'}
              onChange={(e) => setUploadMethod(e.target.value as 'url' | 'file')}
              className="mr-2"
            />
            📁 Upload File
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="uploadMethod"
              value="url"
              checked={uploadMethod === 'url'}
              onChange={(e) => setUploadMethod(e.target.value as 'url' | 'file')}
              className="mr-2"
            />
            🔗 Image URL
          </label>
        </div>

        {uploadMethod === 'file' ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              {imagePreview && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={clearImage}
                  className="text-red-600 hover:text-red-700"
                >
                  Clear
                </Button>
              )}
            </div>
            <p className="text-xs text-gray-500">
              Supports JPG, PNG, GIF up to 5MB
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <input
                type="url"
                value={formData.imageUrl || ''}
                onChange={(e) => handleUrlChange(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="https://example.com/image.jpg"
              />
              {imagePreview && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={clearImage}
                  className="text-red-600 hover:text-red-700"
                >
                  Clear
                </Button>
              )}
            </div>
            <p className="text-xs text-gray-500">
              Enter a direct link to your image
            </p>
          </div>
        )}

        {/* Image Preview */}
        {imagePreview && (
          <div className="mt-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Preview:</p>
            <div className="relative inline-block">
              <img
                src={imagePreview}
                alt="Preview"
                className="w-32 h-32 object-cover rounded-lg border border-gray-300"
                onError={() => {
                  setImagePreview(null)
                  alert('Failed to load image. Please check the URL or try a different image.')
                }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={saving}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          {saving ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Saving...
            </>
          ) : (
            formData.id !== undefined ? 'Update Item' : 'Add Item'
          )}
        </Button>
      </div>
    </form>
  )
}
