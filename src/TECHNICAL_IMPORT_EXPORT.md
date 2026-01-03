# Technical Documentation: Import/Export Page

## Overview

The Import/Export page (`/import-export`) allows users to bulk import todos from CSV/Excel files and export todos to Excel/CSV format. Supports merge and replace modes for imports.

## Route

- **Path**: `/import-export`
- **File**: `src/app/import-export/page.tsx`
- **Type**: Client Component (marked with `'use client'`)

## Frontend Files

### Page Component
- **File**: `src/app/import-export/page.tsx`
- **Type**: React Client Component
- **Purpose**: Wrapper page that displays ImportExport component

### Import/Export Component
- **File**: `src/components/ImportExport.tsx`
- **Type**: React Client Component
- **Purpose**: Main UI for import/export functionality
- **Features**:
  - File upload interface
  - Import mode selection (merge/replace)
  - Export buttons
  - Status messages
  - Help text

### Custom Hook
- **File**: `src/hooks/useTodos.ts`
- **Usage**: Fetches todos for export and refreshes after import
- **Methods Used**: `todos`, `refresh`

## Backend Files

### Import/Export Utilities
- **File**: `src/lib/importExport.ts`
- **Purpose**: Core import/export logic
- **Functions**:
  - `importFromCSV` - Parse and import CSV files
  - `importFromExcel` - Parse and import Excel files
  - `exportToExcel` - Generate Excel file
  - `exportToCSV` - Generate CSV file
  - `downloadFile` - Trigger file download

### Storage Layer
- **File**: `src/lib/db.ts`
- **Usage**: Direct access to `todoStorage` for bulk operations
- **Methods**: `clear()`, `create()`

### Model Layer
- **File**: `src/models/todo.model.ts`
- **Usage**: Validates imported data before creation
- **Method**: `TodoModel.create()`

## Libraries Used

1. **papaparse** (v5.4.1)
   - **Purpose**: CSV parsing
   - **Usage**:
     - `Papa.parse()` - Parse CSV files
     - `Papa.unparse()` - Convert data to CSV string
   - **Features**:
     - Header row detection
     - Automatic type conversion
     - Error handling

2. **xlsx** (v0.18.5)
   - **Purpose**: Excel file handling
   - **Usage**:
     - `XLSX.read()` - Read Excel files
     - `XLSX.utils.sheet_to_json()` - Convert sheet to JSON
     - `XLSX.utils.json_to_sheet()` - Convert JSON to sheet
     - `XLSX.write()` - Generate Excel file
   - **Features**:
     - Supports .xlsx and .xls formats
     - Binary file reading
     - Array buffer generation

3. **React**
   - `useState` - Component state (mode, loading, messages)
   - `useRef` - File input reference
   - File input handling

4. **Next.js**
   - App Router for routing
   - Client Components for file handling

5. **Browser APIs**
   - `FileReader` - Read file contents
   - `Blob` - Create downloadable files
   - `URL.createObjectURL()` - Generate download links

## Data Storage

### Storage Implementation
- **File**: `src/lib/db.ts`
- **Technology**: Browser localStorage
- **Storage Key**: `todo-app-todos`
- **Format**: JSON array of Todo objects

### Import Modes

**Merge Mode**:
- Adds imported todos to existing todos
- Preserves existing data
- May create duplicates if same todo imported twice

**Replace Mode**:
- Clears all existing todos
- Imports new todos
- Complete replacement of data

## Features Implementation

### 1. CSV Import

**Process**:
1. User selects CSV file
2. `papaparse` reads file
3. Headers normalized to standard format
4. Each row converted to `CreateTodoDTO`
5. Data validated using `TodoModel`
6. Todos created via `todoStorage`
7. Success/error count returned

**Header Normalization**:
- Flexible header matching:
  - Title: "title", "task", "todo", "name"
  - Description: "description", "desc", "details", "notes"
  - Category: "category", "cat", "type"
  - Due Date: "due date", "duedate", "due", "deadline"
  - Status: "status", "state", "completed"
  - Priority: "priority", "prio", "importance"

**Data Validation**:
- Title required (skips rows without title)
- Category validated against allowed values
- Status normalized (completed/done/1/true → completed)
- Date parsing with error handling
- Priority converted to number

### 2. Excel Import

**Process**:
1. User selects Excel file (.xlsx or .xls)
2. `FileReader` reads file as binary
3. `xlsx` library parses workbook
4. First sheet extracted
5. Headers from first row
6. Data rows converted to objects
7. Same validation as CSV
8. Todos created via `todoStorage`

**Excel-Specific**:
- Reads first sheet only
- Handles empty cells gracefully
- Supports multiple Excel formats

### 3. Excel Export

**Process**:
1. Todos fetched from storage
2. Data formatted for Excel:
   - Title, Description, Category
   - Due Date (formatted as locale date)
   - Status (Completed/Pending)
   - Priority
   - Created/Updated timestamps
3. `xlsx` creates workbook
4. Sheet created with formatted data
5. Workbook converted to array buffer
6. Blob created with Excel MIME type
7. File downloaded via `downloadFile()`

**File Format**:
- .xlsx format (modern Excel)
- Single sheet named "Todos"
- Formatted columns with headers

### 4. CSV Export

**Process**:
1. Todos fetched from storage
2. Data formatted (same as Excel)
3. `papaparse.unparse()` converts to CSV string
4. Blob created with CSV MIME type
5. File downloaded

**CSV Format**:
- Comma-separated values
- Headers in first row
- UTF-8 encoding
- Proper escaping of special characters

### 5. File Download

**Implementation**:
- Creates temporary `<a>` element
- Sets `href` to object URL
- Sets `download` attribute with filename
- Programmatically clicks link
- Removes element and revokes URL

**Filename Format**:
- Excel: `todos-export-YYYY-MM-DD.xlsx`
- CSV: `todos-export-YYYY-MM-DD.csv`

## Data Flow

### Import Flow
```
User selects file
    ↓
FileReader reads file
    ↓
Parse (CSV/Excel)
    ↓
Normalize headers
    ↓
Convert rows to DTOs
    ↓
Validate with TodoModel
    ↓
Create todos via todoStorage
    ↓
Update localStorage
    ↓
Refresh UI
```

### Export Flow
```
User clicks export
    ↓
Fetch todos from storage
    ↓
Format data
    ↓
Generate file (Excel/CSV)
    ↓
Create Blob
    ↓
Trigger download
```

## Error Handling

1. **File Format Validation**:
   - Checks file extension
   - Rejects unsupported formats
   - Shows user-friendly error

2. **Parsing Errors**:
   - Catches parsing exceptions
   - Logs detailed errors
   - Shows summary to user
   - Continues processing valid rows

3. **Validation Errors**:
   - Skips invalid rows
   - Logs warnings
   - Reports error count
   - Shows success count

4. **Storage Errors**:
   - Handles quota exceeded
   - Shows error message
   - Prevents data loss

## State Management

### Component State
- `importMode` - 'merge' or 'replace'
- `importing` - Loading state for import
- `exporting` - Loading state for export
- `message` - Success/error/info message
- `fileInputRef` - Reference to file input

## File Format Specifications

### Import Format

**Required Columns**:
- Title (or Task, Todo, Name)

**Optional Columns**:
- Description (or Desc, Details, Notes)
- Category (Work, Personal, Urgent, Shopping, Health)
- Due Date (various date formats supported)
- Status (pending, completed, done, true, 1)
- Priority (1-5, where 5 is highest)

**Example CSV**:
```csv
Title,Description,Category,Due Date,Status,Priority
Complete project,Finish the todo app,Work,2024-12-31,pending,5
Buy groceries,Milk and eggs,Shopping,2024-01-15,completed,3
```

### Export Format

**Columns Exported**:
- Title
- Description
- Category
- Due Date (formatted)
- Status (Completed/Pending)
- Priority
- Created At (formatted)
- Updated At (formatted)

## Performance Considerations

1. **File Size**:
   - CSV: Handles large files efficiently
   - Excel: May be slower for very large files
   - Consider chunking for 1000+ rows

2. **Memory**:
   - Files read into memory
   - Large files may cause issues
   - Consider streaming for very large imports

3. **Validation**:
   - Validates each row individually
   - Continues on errors
   - Reports summary at end

## Type Safety

- Uses TypeScript types from `src/types/todo.ts`
- `TodoImportRow` interface for import data
- `Todo` interface for export data
- Type-safe file operations

## Limitations

1. **Browser Storage**: Limited by localStorage quota (~5-10MB)
2. **File Size**: Large files may cause performance issues
3. **Single Sheet**: Excel import only reads first sheet
4. **No Preview**: Cannot preview before importing
5. **No Undo**: Import cannot be undone (except replace mode)

## Future Enhancements

- Import preview before confirmation
- Progress bar for large imports
- Undo import functionality
- Export filters (by category, date range, status)
- Template download for import
- Import from Google Sheets
- Export to PDF
- Scheduled exports
- Cloud backup integration

