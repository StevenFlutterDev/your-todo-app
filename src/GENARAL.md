# Todo Application - Source Code Structure

## Overview

This directory contains the source code for the Todo Application, organized following best practices for maintainability, scalability, and testability.

## Quick Start

1. **Review the structure**: See `STRUCTURE.md` for detailed architecture
2. **Check setup**: See `SETUP.md` for configuration notes
3. **Start coding**: Use the example files as templates

## Directory Overview

### `/app` - Next.js App Router
- **Purpose**: Routing and pages
- **Files**: `page.tsx`, `layout.tsx`, API routes
- **Note**: Next.js supports both `app/` (root) and `src/app/`. This project uses `src/app/`.

### `/components` - UI Components
- **Purpose**: Reusable React components
- **Files**: `TodoForm.tsx`, `TodoItem.tsx`, `TodoList.tsx`
- **Best Practice**: Keep components focused, reusable, and well-typed

### `/hooks` - Custom React Hooks
- **Purpose**: Reusable React logic
- **Files**: `useTodos.ts`
- **Best Practice**: Encapsulate stateful logic, handle loading/error states

### `/services` - Business Logic
- **Purpose**: Application business rules
- **Files**: `todo.service.ts`
- **Best Practice**: No UI dependencies, pure business logic

### `/repositories` - Data Access
- **Purpose**: Abstract data operations
- **Files**: `todo.repository.ts`
- **Best Practice**: Swappable data sources, no business logic

### `/models` - Domain Models
- **Purpose**: Core business entities
- **Files**: `todo.model.ts`
- **Best Practice**: Validation, business rules, framework-agnostic

### `/types` - TypeScript Types
- **Purpose**: Shared type definitions
- **Files**: `todo.ts`
- **Best Practice**: Centralized types, exported for reuse

### `/lib` - Utilities
- **Purpose**: Technical helpers and infrastructure
- **Files**: `db.ts`
- **Best Practice**: Storage abstraction, utilities, helpers

## Architecture Pattern

This project follows a **layered architecture** pattern:

```
┌─────────────────────────────────────┐
│   Presentation Layer (Components)   │
├─────────────────────────────────────┤
│   Application Layer (Hooks)         │
├─────────────────────────────────────┤
│   Business Logic (Services)         │
├─────────────────────────────────────┤
│   Data Access (Repositories)        │
├─────────────────────────────────────┤
│   Domain (Models)                   │
├─────────────────────────────────────┤
│   Infrastructure (lib)               │
└─────────────────────────────────────┘
```

## Key Features

✅ **Separation of Concerns**: Each layer has clear responsibilities  
✅ **Type Safety**: Full TypeScript support throughout  
✅ **Testability**: Easy to test each layer independently  
✅ **Maintainability**: Clear structure, well-documented  
✅ **Scalability**: Easy to add new features  
✅ **Best Practices**: Follows Next.js and React conventions  

## Example Files

All example files include:
- Comprehensive comments explaining purpose and usage
- TypeScript types for type safety
- Error handling
- Best practices implementation
- Ready-to-use code structure

## Next Steps

1. Review example files to understand patterns
2. Implement missing features (Calendar, Drag-and-Drop, etc.)
3. Add tests for each layer
4. Enhance UI/UX based on requirements
5. Add import/export functionality
6. Implement additional features from requirements

## Notes

- All files use TypeScript for type safety
- Components use Tailwind CSS for styling
- LocalStorage is used for persistence (can be swapped for IndexedDB or API)
- The structure supports easy migration to a backend API

