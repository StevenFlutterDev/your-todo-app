# Todo List Application

A comprehensive, feature-rich Todo List application built with Next.js, TypeScript, and Tailwind CSS. This application provides an intuitive interface for managing tasks with advanced features like filtering, sorting, pagination, calendar view, and import/export functionality.

## Features

### Core Functionality
- ✅ **Task Management**: Create, read, update, and delete todos
- ✅ **Task Status**: Mark tasks as completed or pending
- ✅ **Categories**: Organize tasks by category (Work, Personal, Urgent, Shopping, Health)
- ✅ **Due Dates**: Set and track due dates for tasks
- ✅ **Priorities**: Assign priority levels to tasks

### Advanced Features
- 🔍 **Search & Filter**: Search tasks by keywords, filter by status and category
- 📄 **Pagination**: Control how many tasks are displayed per page (5, 10, 15, 20)
- 📅 **Calendar View**: Visualize tasks on a calendar with drag-and-drop to change due dates
- 📊 **Sorting**: Sort tasks by due date, creation date, title, or category
- 📥 **Import**: Bulk import tasks from CSV or Excel files
- 📤 **Export**: Export tasks to Excel or CSV format
- 💾 **Persistent Storage**: All data is saved in browser's localStorage

### User Experience
- 🌙 **Dark Mode**: Full dark mode support
- 📱 **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- ⚡ **Fast Performance**: Optimized for quick loading and smooth interactions

## Technology Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Date Handling**: date-fns
- **File Processing**: 
  - papaparse (CSV parsing)
  - xlsx (Excel file handling)
- **Storage**: Browser localStorage

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm, yarn, pnpm, or bun package manager

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd your-todo-app
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

The project follows a clean architecture pattern with clear separation of concerns:

```
src/
├── app/              # Next.js pages and API routes
├── components/       # Reusable UI components
├── hooks/           # Custom React hooks
├── services/        # Business logic layer
├── repositories/    # Data access layer
├── models/          # Domain models
├── types/           # TypeScript type definitions
└── lib/             # Utilities and helpers
```

For detailed architecture information, see:
- [SETUP.md](./SETUP.md) - Setup and migration information
- [src/STRUCTURE.md](./src/STRUCTURE.md) - Detailed architecture documentation
- [src/TECHNICAL_*.md](./src/) - Technical documentation for each page

## Available Pages

- **Home** (`/`) - Landing page with navigation
- **My Todos** (`/todos`) - Main todo management interface
- **Calendar View** (`/calendar`) - Calendar visualization of tasks
- **Import/Export** (`/import-export`) - Bulk import and export functionality

## Development

### Build for Production

```bash
npm run build
npm start
```

### Linting

```bash
npm run lint
```

## Data Storage

The application uses browser localStorage for data persistence. All todos are stored locally in your browser and persist across page reloads. The storage key is `todo-app-todos`.

**Note**: Data is stored locally in your browser. Clearing browser data will remove all todos.

## Import/Export Formats

### Import
- **CSV**: Comma-separated values with headers (Title, Description, Category, Due Date, Status, Priority)
- **Excel**: .xlsx or .xls files with the same column structure

### Export
- **Excel**: .xlsx format with formatted columns
- **CSV**: Comma-separated values file

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## License

This project is private and for personal use.
