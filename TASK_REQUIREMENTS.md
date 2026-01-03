# Task: Build a Comprehensive To-Do List Application

## Overview

Build a comprehensive To-Do List application using Next.js and any open-source UI framework of your choice (e.g., Bootstrap, Ant Design, Material-UI). This application should provide users with an intuitive interface to manage their tasks efficiently.

---

## Project Setup and Installation

### Prerequisites

1. **Install Node.js**
   - Download Node.js from [Node.js official website](https://nodejs.org/en) to install the runtime environment.
   - Verify installation by running:
     ```bash
     node --version
     npm --version
     ```

2. **Setup Next.js Application**
   ```bash
   # Navigate to your desired directory
   npx create-next-app@latest your-todo-app
   
   # Navigate to your project
   cd your-todo-app
   
   # Start development server
   npm run dev
   ```

---

## Requirements

### 1. Basic Functionality

- [ ] **List to-do items** - Display all tasks in a list format
- [ ] **Add new to-do items** - Create new tasks with required fields
- [ ] **Delete to-do items** - Remove tasks from the list
- [ ] **Edit to-do items** - Modify existing task details
- [ ] **Mark complete/incomplete** - Toggle task completion status
- [ ] **Set due date** - Assign a due date for each task
- [ ] **Categorize tasks** - Assign categories (e.g., Work, Personal, Urgent)
  - Implement dropdown or radio buttons for category selection when adding a task

### 2. Pagination

- [ ] **Control display count** - Limit number of tasks displayed per page
- [ ] **Items per page selector** - Provide dropdown or slider for selecting tasks per page (e.g., 5, 10, 15, or 20 tasks)
- [ ] **Navigation controls** - Display pagination controls:
  - Previous/Next buttons
  - Page numbers
  - Current page indicator
  - Total pages indicator (based on total number of tasks)

### 3. Searching, Filtering and Sorting

- [ ] **Search functionality** - Search bar to filter tasks by keywords in task description
- [ ] **Status filtering** - Filter tasks by completion status:
  - Show only completed tasks
  - Show only incomplete tasks
  - Show all tasks
- [ ] **Sorting by due date** - Sort tasks by due date:
  - Ascending order (earliest first)
  - Descending order (latest first)

### 4. Persistent Storage

- [ ] **Local storage** - Research and implement local storage management
- [ ] **Data persistence** - Tasks should persist across page reloads
- [ ] **Data restoration** - Previously added tasks should be displayed when application is reopened

### 5. Import To-Do List

- [ ] **Bulk import** - Allow users to import tasks in bulk
- [ ] **File formats** - Support CSV and Excel file formats

### 6. Export as Report

- [ ] **Export functionality** - Allow users to export/download to-do items
- [ ] **Export format** - Export in Excel format

### 7. Calendar View (Optional - Extra Credit)

- [ ] **Calendar component** - Display tasks based on their due dates
- [ ] **Daily task display** - Each day in the calendar should show tasks due on that date
- [ ] **Category color coding** - Assign different colors to tasks based on category:
  - Work
  - Personal
  - Urgent
  - Use consistent color scheme for easy category identification
- [ ] **Library recommendation** - Use a library like:
  - `react-calendar`
  - `fullcalendar-react`
  - `react-big-calendar`
  - Or create a custom calendar component

### 8. Drag-and-Drop Reordering (Optional - Extra Credit)

- [ ] **Reordering functionality** - Allow users to reorder tasks by dragging and dropping
- [ ] **Library recommendation** - Use a library like:
  - `react-beautiful-dnd`
  - `react-dnd`

---

## Suggested Code Structure

```
/todo-app
│
├── /app
│   ├── /components
│   │   ├── TodoList.tsx
│   │   ├── Calendar.tsx
│   │   ├── TodoItem.tsx
│   │   ├── AddTodo.tsx
│   │   ├── Filters.tsx
│   │   └── EditTodo.tsx
│   │
│   ├── /hooks
│   │   └── useTodos.ts
│   │
│   ├── layout.tsx
│   └── page.tsx
│
├── /public
│   └── (static assets)
│
└── package.json
```

---

## Notes for Developers

### Technology Stack
- **Framework**: Next.js
- **UI Framework**: Choose from Bootstrap, Ant Design, Material-UI, or similar
- **Language**: TypeScript (based on existing project structure)

### Implementation Considerations

1. **State Management**: Consider using React hooks (useState, useEffect) or a state management library
2. **Local Storage**: Research localStorage, sessionStorage, or IndexedDB for data persistence
3. **File Handling**: For import/export, consider libraries like:
   - `papaparse` for CSV parsing
   - `xlsx` or `exceljs` for Excel file handling
4. **Date Handling**: Use a date library like `date-fns` or `dayjs` for date operations
5. **Type Safety**: Leverage TypeScript for type safety throughout the application

### Testing Checklist

- [ ] All basic CRUD operations work correctly
- [ ] Pagination displays correct number of items
- [ ] Search filters tasks appropriately
- [ ] Filters work in combination with search
- [ ] Sorting maintains correct order
- [ ] Data persists after page reload
- [ ] Import functionality handles various file formats
- [ ] Export generates correct Excel file
- [ ] Calendar view displays tasks correctly
- [ ] Drag-and-drop reordering works smoothly

---

## Deliverables

1. Fully functional To-Do List application
2. Clean, maintainable code following best practices
3. Responsive design that works on different screen sizes
4. Proper error handling and user feedback
5. Documentation (README.md) explaining setup and usage
