# Technical Documentation: My Todos Page

## Overview

The My Todos page (`/todos`) is the main interface for managing todos. It provides comprehensive CRUD operations, filtering, sorting, pagination, and search functionality.

## Route

- **Path**: `/todos`
- **File**: `src/app/todos/page.tsx`
- **Type**: Client Component (marked with `'use client'`)

## Frontend Files

### Page Component
- **File**: `src/app/todos/page.tsx`
- **Type**: React Client Component
- **Purpose**: Main page component that orchestrates todo management

### UI Components
- **File**: `src/components/TodoList.tsx`
  - Displays paginated list of todos
  - Handles pagination controls
  - Shows loading and error states

- **File**: `src/components/TodoForm.tsx`
  - Form for creating new todos
  - Form for editing existing todos
  - Input validation

- **File**: `src/components/TodoItem.tsx`
  - Individual todo item display
  - Toggle completion
  - Edit and delete actions

### Custom Hook
- **File**: `src/hooks/useTodos.ts`
  - Manages todo state
  - Provides CRUD operations
  - Handles filtering and pagination
  - Manages loading and error states

## Backend Files

### API Route
- **File**: `src/app/api/todos/route.ts`
- **Endpoint**: `/api/todos`
- **Methods**: GET, POST, PUT, DELETE
- **Purpose**: HTTP API endpoints for todo operations

### Service Layer
- **File**: `src/services/todo.service.ts`
- **Purpose**: Business logic for todo operations
- **Responsibilities**:
  - Validation
  - Business rules
  - Orchestration

### Repository Layer
- **File**: `src/repositories/todo.repository.ts`
- **Purpose**: Data access abstraction
- **Responsibilities**:
  - Filtering
  - Sorting
  - Pagination
  - Data transformation

### Model Layer
- **File**: `src/models/todo.model.ts`
- **Purpose**: Domain model with validation
- **Responsibilities**:
  - Data validation
  - Business rules
  - Entity creation

## Libraries Used

1. **Next.js**
   - App Router for routing
   - API Routes for backend endpoints
   - Client Components for interactivity

2. **React**
   - `useState` - Component state management
   - `useEffect` - Side effects and data fetching
   - `useCallback` - Memoized callbacks

3. **TypeScript**
   - Type safety across all layers
   - Interfaces defined in `src/types/todo.ts`

4. **Tailwind CSS**
   - Styling and responsive design
   - Dark mode support

## Data Storage

### Storage Implementation
- **File**: `src/lib/db.ts`
- **Technology**: Browser localStorage
- **Storage Key**: `todo-app-todos`
- **Format**: JSON array of Todo objects

### Data Flow
```
User Action
    ↓
Component (UI)
    ↓
useTodos Hook
    ↓
API Route (/api/todos)
    ↓
Todo Service
    ↓
Todo Repository
    ↓
Storage (localStorage)
```

## Features Implementation

### 1. CRUD Operations

**Create**:
- User fills form in `TodoForm.tsx`
- Calls `createTodo` from `useTodos` hook
- Hook calls API POST `/api/todos`
- Service validates and creates via repository
- Repository saves to localStorage

**Read**:
- `useTodos` hook fetches on mount
- Calls API GET `/api/todos` with filters/pagination
- Repository retrieves from localStorage
- Data filtered, sorted, and paginated
- Results displayed in `TodoList.tsx`

**Update**:
- User clicks edit in `TodoItem.tsx`
- Form pre-filled with existing data
- Calls `updateTodo` from hook
- API PUT `/api/todos` with updated data
- Repository updates localStorage

**Delete**:
- User confirms deletion
- Calls `deleteTodo` from hook
- API DELETE `/api/todos?id=...`
- Repository removes from localStorage

### 2. Filtering

**Implementation**:
- Filters stored in component state
- Passed to `useTodos` hook
- Hook passes to API as query parameters
- Repository filters in-memory array
- Applied before pagination

**Filter Types**:
- **Status**: pending, completed, all
- **Category**: Work, Personal, Urgent, Shopping, Health, all
- **Search**: Text search in title and description

### 3. Sorting

**Implementation**:
- Sort field and order in filter state
- Applied in repository layer
- Sorts before pagination

**Sort Options**:
- **By Field**: createdAt, dueDate, title, category
- **Order**: ascending, descending

### 4. Pagination

**Implementation**:
- Page number and page size in component state
- Repository slices array after filtering/sorting
- Returns paginated response with metadata
- `TodoList` component renders pagination controls

**Pagination Controls**:
- Previous/Next buttons
- Page number buttons
- Items per page selector (5, 10, 15, 20)
- Total pages indicator

## State Management

### Component State (`page.tsx`)
- `filters` - Current filter configuration
- `page` - Current page number
- `pageSize` - Items per page
- `showAddForm` - Add form visibility
- `editingTodoId` - Currently editing todo ID

### Hook State (`useTodos.ts`)
- `todos` - Array of todos for current page
- `loading` - Loading state
- `error` - Error message
- `pagination` - Pagination metadata

## Error Handling

1. **API Level**: Returns appropriate HTTP status codes
2. **Service Level**: Validates data and throws meaningful errors
3. **Hook Level**: Catches errors and sets error state
4. **Component Level**: Displays error messages to user

## Performance Considerations

1. **Caching**: localStorage has in-memory cache in `db.ts`
2. **Memoization**: `useCallback` used in hooks to prevent unnecessary re-renders
3. **Pagination**: Only loads current page of todos
4. **Filtering**: Applied in-memory (suitable for localStorage)

## Type Safety

All data flows through TypeScript types:
- `Todo` - Main todo interface
- `CreateTodoDTO` - Data for creating todos
- `UpdateTodoDTO` - Data for updating todos
- `TodoFilters` - Filter configuration
- `PaginatedResponse<T>` - Paginated data wrapper

## Future Enhancements

- Server-side rendering for initial load
- Real-time updates with WebSockets
- IndexedDB for larger datasets
- Optimistic UI updates
- Undo/redo functionality
- Bulk operations (select multiple, delete/update)

