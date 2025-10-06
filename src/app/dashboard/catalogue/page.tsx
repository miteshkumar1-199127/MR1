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
        i === index ? { name: item.name, description: item.description, category: item.category, price: item.price, imageUrl: item.imageUrl } : existingItem
      )
    } else {
      // Adding new item
      updatedItems = [...catalogueItems, { name: item.name, description: item.description, category: item.category, price: item.price, imageUrl: item.imageUrl }]
    }
    
    setCatalogueItems(updatedItems)
    await saveCatalogue(updatedItems)
    setShowAddForm(false)
    setEditingItem(null)
  }

  const saveCatalogue = async (items: CatalogueItem[]) => {
    if (!businessId) return

    setSaving(true)
    try {
      // Clean the items data before sending
      const cleanedItems = items.map(item => ({
        name: item.name,
        description: item.description || '',
        category: item.category || '',
        price: item.price && !isNaN(Number(item.price)) ? Number(item.price) : 0,
        imageUrl: item.imageUrl || ''
      }))

      const response = await fetch('/api/catalogue', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ businessId, catalogueItems: cleanedItems })
      })

      if (response.ok) {
        // Update localStorage
        const storedBusinessData = localStorage.getItem('businessData')
        if (storedBusinessData) {
          const businessData = JSON.parse(storedBusinessData)
          businessData.catalogue = JSON.stringify(cleanedItems)
          localStorage.setItem('businessData', JSON.stringify(businessData))
        }
        console.log('Catalogue saved successfully')
      } else {
        const errorData = await response.json()
        console.error('API Error:', errorData)
        alert(`Error saving catalogue: ${errorData.error || 'Please try again.'}`)
      }
    } catch (error) {
      console.error('Error saving catalogue:', error)
      alert('Error saving catalogue. Please check your connection and try again.')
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
              <div className="text-4xl mb-4">📦</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No items in your catalogue</h3>
              <p className="text-gray-500 mb-6">
                Add your products or services to get personalized AI content suggestions.
              </p>
              <div className="flex gap-3 justify-center">
                <Button onClick={addNewItem}>
                  Add Your First Item
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowExcelModal(true)}
                  className="bg-green-50 hover:bg-green-100 text-green-700 border-green-200"
                >
                  📊 Upload Excel File
                </Button>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {catalogueItems.map((item, index) => (
                <div key={index} className="p-6">
                  <div className="flex gap-4">
                    {/* Product Image */}
                    {item.imageUrl ? (
                      <div className="flex-shrink-0">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-20 h-20 object-cover rounded-lg border border-gray-300"
                        />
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

          {/* Format Guide */}
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="text-lg font-semibold text-blue-900 mb-3 flex items-center gap-2">
              📋 Excel Format Guide
            </h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="font-medium text-blue-800">Required Column:</p>
                <ul className="list-disc list-inside text-blue-700 ml-4">
                  <li><strong>Name</strong> (or "Product Name", "Item Name", "Title")</li>
                </ul>
              </div>
              <div>
                <p className="font-medium text-blue-800">Optional Columns:</p>
                <ul className="list-disc list-inside text-blue-700 ml-4">
                  <li><strong>Description</strong> (or "Desc", "Details")</li>
                  <li><strong>Category</strong> (or "Type", "Group")</li>
                  <li><strong>Price</strong> (or "Cost", "Amount") - numbers only</li>
                  <li><strong>Image URL</strong> (or "Image", "Photo", "Picture")</li>
                </ul>
              </div>
              <div className="bg-white p-3 rounded border">
                <p className="font-medium text-gray-800 mb-2">Example format:</p>
                <div className="font-mono text-xs bg-gray-100 p-2 rounded overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-1">Name</th>
                        <th className="text-left p-1">Description</th>
                        <th className="text-left p-1">Category</th>
                        <th className="text-left p-1">Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="p-1">Pizza</td>
                        <td className="p-1">Delicious pizza</td>
                        <td className="p-1">Food</td>
                        <td className="p-1">12.99</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            <div className="mt-4">
              <Button
                variant="outline"
                onClick={downloadTemplate}
                className="text-blue-700 border-blue-300 hover:bg-blue-100"
              >
                📥 Download Template
              </Button>
            </div>
          </div>

          {/* File Upload Area */}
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
                  <p className="text-lg font-medium text-green-800">{selectedFile.name}</p>
                  <p className="text-sm text-green-600">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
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
                <div className="text-4xl">📊</div>
                <div>
                  <p className="text-lg font-medium text-gray-700">
                    Drop your Excel file here, or click to browse
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    Supports .xlsx, .xls, and .csv files (max 10MB)
                  </p>
                </div>
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="file-upload"
                  disabled={uploading}
                />
                <label
                  htmlFor="file-upload"
                  className="inline-block px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer transition-colors"
                >
                  Browse Files
                </label>
              </div>
            )}
          </div>

          {/* Important Notes */}
          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h4 className="font-semibold text-yellow-800 mb-2 flex items-center gap-2">
              ⚠️ Important Notes
            </h4>
            <ul className="text-sm text-yellow-700 space-y-1">
              <li>• This will replace all existing items in your catalogue</li>
              <li>• Column names are case-insensitive</li>
              <li>• Empty rows will be skipped</li>
              <li>• Price should be numbers only (currency symbols will be removed)</li>
              <li>• Image URLs should be complete web addresses</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-6 pt-4 border-t">
            <Button
              onClick={handleUpload}
              disabled={!selectedFile || uploading}
              className="flex-1"
            >
              {uploading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Uploading...
                </>
              ) : (
                'Upload & Import'
              )}
            </Button>
            <Button
              variant="outline"
              onClick={onClose}
              disabled={uploading}
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

// Item Form Component
function ItemForm({ 
  item, 
  onSave, 
  onCancel, 
  saving 
}: { 
  item: CatalogueItem
  onSave: (item: CatalogueItem) => void
  onCancel: () => void
  saving: boolean
}) {
  const [formData, setFormData] = useState<CatalogueItem>(item)
  const [imageUploading, setImageUploading] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name.trim()) {
      alert('Please enter a product/service name')
      return
    }
    onSave(formData)
  }

  const handleChange = (field: keyof CatalogueItem, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file')
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size should be less than 5MB')
      return
    }

    setImageUploading(true)
    try {
      // Convert image to base64 for demo purposes
      // In a real app, you'd upload to a cloud storage service
      const reader = new FileReader()
      reader.onload = (event) => {
        const imageUrl = event.target?.result as string
        handleChange('imageUrl', imageUrl)
        setImageUploading(false)
      }
      reader.onerror = () => {
        alert('Error reading image file')
        setImageUploading(false)
      }
      reader.readAsDataURL(file)
    } catch (error) {
      console.error('Error uploading image:', error)
      alert('Error uploading image')
      setImageUploading(false)
    }
  }

  const removeImage = () => {
    handleChange('imageUrl', '')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Product/Service Name *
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
          <label className="block text-sm font-medium text-gray-700 mb-2">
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
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Description
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => handleChange('description', e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Brief description of your product/service..."
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Price (Optional)
          </label>
          <input
            type="number"
            value={formData.price || ''}
            onChange={(e) => {
              const value = e.target.value
              handleChange('price', value ? parseFloat(value) : '')
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0.00"
            step="0.01"
            min="0"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Product Image (Optional)
          </label>
          <div className="space-y-2">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 file:mr-4 file:py-1 file:px-2 file:rounded file:border-0 file:text-sm file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              disabled={imageUploading}
            />
            {imageUploading && (
              <p className="text-sm text-blue-600">Uploading image...</p>
            )}
          </div>
        </div>
      </div>

      {/* Image Preview */}
      {formData.imageUrl && (
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Image Preview
          </label>
          <div className="relative inline-block">
            <img
              src={formData.imageUrl}
              alt="Product preview"
              className="w-32 h-32 object-cover rounded-lg border border-gray-300"
            />
            <button
              type="button"
              onClick={removeImage}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600"
            >
              ×
            </button>
          </div>
        </div>
      )}
      
      <div className="flex gap-3 pt-4">
        <Button type="submit" disabled={saving || imageUploading}>
          {saving ? 'Saving...' : 'Save Item'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving || imageUploading}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
