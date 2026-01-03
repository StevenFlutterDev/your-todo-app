# Technical Documentation: Calendar Page

## Overview

The Calendar page (`/calendar`) provides a monthly calendar view of todos based on their due dates. Users can drag and drop todos to different dates to update their due dates. Tasks are color-coded by category.

## Route

- **Path**: `/calendar`
- **File**: `src/app/calendar/page.tsx`
- **Type**: Client Component (marked with `'use client'`)

## Frontend Files

### Page Component
- **File**: `src/app/calendar/page.tsx`
- **Type**: React Client Component
- **Purpose**: Main calendar view component

### Custom Hook
- **File**: `src/hooks/useTodos.ts`
- **Usage**: Fetches todos (up to 100) for calendar display
- **Methods Used**: `todos`, `updateTodo`, `refresh`

## Backend Files

### API Route
- **File**: `src/app/api/todos/route.ts`
- **Endpoint**: `/api/todos`
- **Method Used**: GET (to fetch todos), PUT (to update due dates)

### Service Layer
- **File**: `src/services/todo.service.ts`
- **Method**: `updateTodo` - Updates todo with new due date

### Repository Layer
- **File**: `src/repositories/todo.repository.ts`
- **Purpose**: Data access for todos

## Libraries Used

1. **date-fns** (v3.0.0)
   - `format` - Format dates for display
   - `parseISO` - Parse ISO date strings
   - `startOfMonth`, `endOfMonth` - Month boundaries
   - `eachDayOfInterval` - Generate calendar days
   - `isSameMonth`, `isSameDay` - Date comparisons
   - `addMonths`, `subMonths` - Month navigation
   - `startOfWeek`, `endOfWeek` - Week boundaries
   - `isToday` - Check if date is today
   - `isValid` - Validate dates

2. **React**
   - `useState` - Component state (current date, filters, drag state)
   - `useEffect` - Debug logging
   - `useMemo` - Memoized calendar calculations

3. **Next.js**
   - App Router for routing
   - Client Components for interactivity

4. **Tailwind CSS**
   - Calendar grid layout
   - Responsive design
   - Dark mode support

## Data Storage

### Storage Implementation
- **File**: `src/lib/db.ts`
- **Technology**: Browser localStorage
- **Storage Key**: `todo-app-todos`
- **Format**: JSON array of Todo objects

### Data Flow
```
Component loads
    ↓
useTodos hook fetches todos
    ↓
API GET /api/todos
    ↓
Repository retrieves from localStorage
    ↓
Component filters todos with due dates
    ↓
Calendar displays todos on their due dates
```

## Features Implementation

### 1. Calendar Display

**Month Calculation**:
- Uses `date-fns` to calculate month boundaries
- Generates calendar grid including previous/next month days
- 7 columns (days of week) × ~5-6 rows (weeks)

**Day Rendering**:
- Each day cell shows:
  - Day number
  - Todos due on that date
  - Visual indicators (today highlight, current month styling)

### 2. Todo Display on Calendar

**Filtering**:
- Only shows todos with valid due dates
- Filters out todos without `dueDate` field
- Optionally filters by category

**Date Parsing**:
- Custom `parseDateString` function handles:
  - YYYY-MM-DD format (from HTML date inputs)
  - ISO strings (with time components)
  - Normalizes to local date (no time component)

**Color Coding**:
- Each category has assigned color:
  - Work: Blue (#3B82F6)
  - Personal: Green (#10B981)
  - Urgent: Red (#EF4444)
  - Shopping: Amber (#F59E0B)
  - Health: Purple (#8B5CF6)
- Completed tasks: Green (#10B981) with checkmark

### 3. Drag and Drop

**Implementation**:
- Native HTML5 Drag and Drop API
- No external library required

**Flow**:
1. User drags todo item (`draggable` attribute)
2. `onDragStart` stores dragged todo in state
3. Calendar cells have `onDragOver` to allow drops
4. `onDrop` handler:
   - Prevents default behavior
   - Formats target date to YYYY-MM-DD
   - Calls `updateTodo` API
   - Refreshes todo list
   - Clears drag state

**Code Example**:
```typescript
// Drag start
const handleDragStart = (todo: Todo) => {
  setDraggedTodo(todo);
};

// Drop handler
const handleDrop = async (e: React.DragEvent, targetDate: Date) => {
  e.preventDefault();
  if (!draggedTodo) return;
  
  const newDueDate = format(targetDate, 'yyyy-MM-dd');
  await updateTodo({
    id: draggedTodo.id,
    dueDate: newDueDate,
  });
  await refresh();
};
```

### 4. Month Navigation

**Controls**:
- Previous month button
- Next month button
- Today button (jumps to current month)

**State Management**:
- `currentDate` state holds current month
- Navigation updates this state
- Calendar recalculates when state changes

### 5. Category Filtering

**Implementation**:
- Dropdown to select category
- Filters todos before displaying
- Shows count of filtered todos

## State Management

### Component State
- `currentDate` - Currently displayed month
- `selectedCategory` - Category filter ('all' or specific category)
- `draggedTodo` - Todo being dragged (null when not dragging)

### Hook State (from useTodos)
- `todos` - All todos (fetched with pageSize=100)
- `updateTodo` - Function to update todo
- `refresh` - Function to refresh todo list

## Date Handling

### Challenges
- HTML date inputs return YYYY-MM-DD (local date)
- JavaScript Date objects include time
- ISO strings may include timezone info

### Solution
- Custom `parseDateString` function:
  - Handles multiple date formats
  - Normalizes to local date (no time)
  - Returns null for invalid dates

### Date Comparison
- Uses `date-fns` `isSameDay` for accurate day comparison
- Ignores time component
- Works across timezones correctly

## Performance Considerations

1. **Memoization**:
   - `calendarDays` memoized with `useMemo`
   - `todosWithDueDates` memoized to avoid recalculation
   - Recalculates only when dependencies change

2. **Rendering**:
   - Only renders visible month
   - Todos filtered before rendering
   - Efficient date comparisons

3. **Data Fetching**:
   - Fetches up to 100 todos (sufficient for most use cases)
   - Could be optimized with date range filtering

## Error Handling

1. **Invalid Dates**: Skipped with console warning
2. **Drag/Drop Errors**: Alert shown to user
3. **Update Failures**: Error logged, user notified

## Type Safety

- Uses TypeScript types from `src/types/todo.ts`
- `Todo` interface for todo data
- `TodoCategory` type for category values

## Limitations

1. **No Time Support**: Only displays date, not time
2. **Local Storage Only**: Data stored in browser
3. **No Recurring Tasks**: Each todo has single due date
4. **Limited Todos**: Fetches max 100 todos (pagination not used)

## Future Enhancements

- Week view option
- Day view with time slots
- Multiple calendars (work/personal)
- Recurring tasks support
- Date range filtering for large datasets
- Calendar export (iCal format)
- Integration with external calendars
- Reminder notifications

