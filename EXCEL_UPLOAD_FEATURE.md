# Excel Upload Feature for Catalogue Management

## Overview
The catalogue page now supports Excel-based inventory uploads, allowing customers to bulk import their products and services efficiently. This feature provides a seamless customer experience with comprehensive format guidance and error handling.

## Features Implemented

### 📊 File Format Support
- **Excel Files**: `.xlsx`, `.xls`
- **CSV Files**: `.csv`
- **Maximum File Size**: 10MB
- **Case-Insensitive Column Matching**: Flexible column name recognition

### 📋 Column Structure

#### Required Column
- **Name** (accepts: "Name", "Product Name", "Item Name", "Title")

#### Optional Columns
- **Description** (accepts: "Description", "Desc", "Details")
- **Category** (accepts: "Category", "Type", "Group")
- **Price** (accepts: "Price", "Cost", "Amount") - automatically parses numbers and removes currency symbols
- **Image URL** (accepts: "Image URL", "Image", "Photo", "Picture")

### 🎯 Customer Experience Features

#### 1. Upload Modal with Format Guide
- **Clear Instructions**: Step-by-step format requirements
- **Visual Examples**: Table showing expected format
- **Template Download**: One-click CSV template download with sample data

#### 2. Drag & Drop Interface
- **Visual Feedback**: Changes color when dragging files
- **File Validation**: Real-time validation with helpful error messages
- **File Preview**: Shows selected file name and size

#### 3. Error Handling & Guidance
- **Format Validation**: Checks for required columns
- **Data Validation**: Validates prices, skips empty rows
- **Detailed Error Messages**: Specific guidance on what went wrong
- **Row-by-Row Feedback**: Shows which rows have issues

#### 4. Success Feedback
- **Import Confirmation**: Shows number of items imported
- **Warning Messages**: Alerts about any data issues encountered
- **Automatic Refresh**: Updates the catalogue display immediately

### 🔧 Technical Implementation

#### API Endpoint: `/api/catalogue/upload-excel`
- **Method**: POST
- **Content-Type**: multipart/form-data
- **Parameters**: 
  - `file`: Excel/CSV file
  - `businessId`: Business identifier

#### Data Processing
1. **File Validation**: Type, size, and format checks
2. **Excel Parsing**: Uses `xlsx` library to read Excel files
3. **Column Mapping**: Flexible column name matching
4. **Data Cleaning**: Price parsing, empty row removal
5. **Database Update**: Replaces existing catalogue items
6. **Cache Update**: Updates localStorage for consistency

#### Error Responses
```json
{
  "error": "Error message",
  "expectedFormat": {
    "requiredColumns": ["Name (required)"],
    "optionalColumns": ["Description", "Category", "Price", "Image URL"],
    "example": "Name | Description | Category | Price | Image URL"
  }
}
```

### 📱 User Interface Components

#### 1. Upload Button
- **Location**: Catalogue page header and empty state
- **Style**: Green accent with Excel icon
- **States**: Normal, disabled during upload

#### 2. Upload Modal
- **Size**: Responsive, max-width 2xl
- **Sections**:
  - Format guide with examples
  - Drag & drop area
  - Important notes
  - Action buttons

#### 3. Format Guide
- **Required vs Optional**: Clear distinction
- **Column Examples**: Shows alternative column names
- **Sample Table**: Visual representation of expected format
- **Template Download**: Generates sample CSV file

### 🚀 Usage Instructions

#### For Customers:
1. **Access**: Go to Catalogue page → Click "📊 Upload Excel"
2. **Prepare File**: Use template or follow format guide
3. **Upload**: Drag & drop or browse for file
4. **Review**: Check format guide if errors occur
5. **Import**: Click "Upload & Import" to process

#### Sample Excel Format:
```
Name                | Description                           | Category | Price  | Image URL
Margherita Pizza    | Classic pizza with tomato and basil  | Food     | 12.99  |
Web Design Service  | Professional website development     | Service  | 500.00 |
Coffee Mug         | Ceramic mug with logo                | Product  | 15.99  | https://example.com/mug.jpg
```

### ⚠️ Important Notes

#### Data Handling
- **Replacement**: Upload replaces ALL existing catalogue items
- **Validation**: Invalid rows are skipped with warnings
- **Backup**: Consider exporting current data before upload

#### File Requirements
- **Headers**: First row must contain column headers
- **Data**: At least one valid data row required
- **Encoding**: UTF-8 recommended for special characters

### 🧪 Testing

#### Test File Created
- **Location**: `smb-social-assistant/sample-inventory.csv`
- **Contents**: 10 sample items across different categories
- **Features**: Mix of complete and partial data

#### Test Steps
1. Run development server: `npm run dev`
2. Navigate to http://localhost:3001
3. Complete business setup if needed
4. Go to Catalogue page
5. Click "📊 Upload Excel"
6. Upload `sample-inventory.csv`
7. Verify all items imported correctly

### 🔄 Integration Points

#### Database
- **Table**: `catalogueItem`
- **Fields**: name, description, category, price, imageUrl, businessId
- **Operation**: DELETE existing + CREATE new items

#### Frontend State
- **React State**: Updates `catalogueItems` array
- **localStorage**: Updates business data cache
- **UI Refresh**: Automatic catalogue display update

### 📈 Benefits

#### For Customers
- **Efficiency**: Bulk import vs manual entry
- **Flexibility**: Multiple file formats supported
- **Guidance**: Clear instructions and error messages
- **Reliability**: Comprehensive validation and error handling

#### For Business
- **Scalability**: Handle large inventories easily
- **User Experience**: Professional, intuitive interface
- **Data Quality**: Validation ensures clean data
- **Support Reduction**: Self-service with clear guidance

## Future Enhancements

### Potential Improvements
- **Excel Export**: Download current catalogue as Excel
- **Partial Updates**: Merge instead of replace option
- **Image Upload**: Handle image files in Excel
- **Validation Preview**: Show data preview before import
- **Undo Functionality**: Restore previous catalogue state
- **Batch Processing**: Handle very large files efficiently

### Advanced Features
- **Column Mapping UI**: Visual column assignment
- **Data Transformation**: Custom field mapping rules
- **Import History**: Track upload history and changes
- **Scheduled Imports**: Automatic periodic updates
- **API Integration**: Connect to external inventory systems
