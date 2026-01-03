# Project Structure Documentation

This document explains the folder structure and architecture of the Todo Application.

## Directory Structure

```
src/
├── app/                    # Next.js App Router (routing + pages)
│   ├── page.tsx            # Home page (/)
│   ├── layout.tsx          # Root layout (shared across all pages)
│   ├── todos/
│   │   └── page.tsx        # Todos page (/todos)
│   │
│   └── api/                # API Routes (backend endpoints)
│       └── todos/
│           └── route.ts     # /api/todos endpoint (GET, POST, PUT, DELETE)
│
├── components/             # Reusable UI Components
│   ├── TodoForm.tsx        # Form for creating/editing todos
│   ├── TodoItem.tsx        # Single todo item display
│   └── TodoList.tsx        # List of todos with pagination
│
├── services/               # Business Logic Layer
│   └── todo.service.ts     # Todo business logic and orchestration
│
├── repositories/           # Data Access Layer
│   └── todo.repository.ts # Todo data access and filtering
│
├── models/                 # Domain Models
│   └── todo.model.ts       # Todo domain model with validation
│
├── types/                  # TypeScript Type Definitions
│   └── todo.ts             # Shared types and interfaces
│
├── lib/                    # Utilities and Helpers
│   └── db.ts               # Storage abstraction (localStorage)
│
└── hooks/                  # Custom React Hooks
    └── useTodos.ts         # Todo management hook
```

## Architecture Layers

### 1. Presentation Layer (`app/`, `components/`)
- **Purpose**: User interface and routing
- **Responsibilities**:
  - Display data to users
  - Handle user interactions
  - Route management
  - UI state management

### 2. Application Layer (`hooks/`)
- **Purpose**: React-specific logic and state management
- **Responsibilities**:
  - Connect UI to business logic
  - Manage component state
  - Handle side effects
  - Provide reusable React logic

### 3. Business Logic Layer (`services/`)
- **Purpose**: Application business rules and workflows
- **Responsibilities**:
  - Implement business logic
  - Orchestrate operations
  - Validate business rules
  - Handle complex workflows

### 4. Data Access Layer (`repositories/`)
- **Purpose**: Abstract data access
- **Responsibilities**:
  - Data retrieval and persistence
  - Filtering and sorting
  - Pagination
  - Data transformation

### 5. Domain Layer (`models/`)
- **Purpose**: Core business entities
- **Responsibilities**:
  - Domain validation
  - Business rules
  - Entity behavior
  - Framework-agnostic logic

### 6. Infrastructure Layer (`lib/`)
- **Purpose**: Technical concerns
- **Responsibilities**:
  - Storage implementation
  - External service integration
  - Utility functions
  - Technical helpers

## Data Flow

```
User Action
    ↓
Component (UI)
    ↓
Hook (React Logic)
    ↓
Service (Business Logic)
    ↓
Repository (Data Access)
    ↓
Storage/API (Persistence)
```

## Key Principles

### Separation of Concerns
- Each layer has a single, well-defined responsibility
- Changes in one layer don't affect others unnecessarily
- Easy to test and maintain

### Dependency Direction
- Dependencies flow inward: UI → Hooks → Services → Repositories → Storage
- Inner layers don't depend on outer layers
- This makes the codebase more maintainable and testable

### Type Safety
- All layers use TypeScript types from `types/`
- Ensures consistency across the application
- Catches errors at compile time

## File Naming Conventions

- **Components**: PascalCase (e.g., `TodoItem.tsx`)
- **Hooks**: camelCase starting with "use" (e.g., `useTodos.ts`)
- **Services**: camelCase with `.service.ts` suffix (e.g., `todo.service.ts`)
- **Repositories**: camelCase with `.repository.ts` suffix (e.g., `todo.repository.ts`)
- **Models**: camelCase with `.model.ts` suffix (e.g., `todo.model.ts`)
- **Types**: camelCase (e.g., `todo.ts`)
- **Utilities**: camelCase (e.g., `db.ts`)
- **Pages**: `page.tsx` (Next.js convention)
- **API Routes**: `route.ts` (Next.js convention)

## Adding New Features

When adding a new feature:

1. **Define Types** (`types/`): Create or extend type definitions
2. **Create Model** (`models/`): Add domain logic and validation
3. **Implement Repository** (`repositories/`): Add data access methods
4. **Build Service** (`services/`): Add business logic
5. **Create Hook** (`hooks/`): Add React-specific logic
6. **Build Components** (`components/`): Create UI components
7. **Add Pages/Routes** (`app/`): Create pages and API routes

## Best Practices

1. **Keep components small and focused**
2. **Use hooks for reusable logic**
3. **Keep business logic in services, not components**
4. **Validate data at the model level**
5. **Handle errors gracefully at each layer**
6. **Use TypeScript for type safety**
7. **Write comments explaining complex logic**
8. **Follow the single responsibility principle**

## Testing Strategy

- **Unit Tests**: Test models, services, and repositories in isolation
- **Integration Tests**: Test hooks and API routes
- **Component Tests**: Test UI components with React Testing Library
- **E2E Tests**: Test complete user workflows

## Future Enhancements

- Add IndexedDB support for larger datasets
- Implement server-side rendering (SSR) where beneficial
- Add real-time updates with WebSockets
- Implement offline support with service workers
- Add data encryption for sensitive tasks
- Migrate to a real database (PostgreSQL, MongoDB, etc.)

