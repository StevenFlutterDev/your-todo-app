/**
 * TypeScript Type Definitions for Todo Application
 * 
 * This file contains all shared TypeScript types and interfaces used across
 * the application. Centralizing types here ensures consistency and makes
 * refactoring easier.
 * 
 * Best Practices:
 * - Use interfaces for object shapes that might be extended
 * - Use types for unions, intersections, and computed types
 * - Export types that are used in multiple files
 * - Keep types focused and single-purpose
 */

/**
 * Task categories available in the application
 * Add or remove categories as needed
 */
export type TodoCategory = 'Work' | 'Personal' | 'Urgent' | 'Shopping' | 'Health';

/**
 * Completion status of a todo item
 */
export type TodoStatus = 'pending' | 'completed';

/**
 * Sort order for tasks
 */
export type SortOrder = 'asc' | 'desc';

/**
 * Sort field options
 */
export type SortField = 'dueDate' | 'createdAt' | 'title' | 'category';

/**
 * Filter options for the todo list
 */
export interface TodoFilters {
  /** Search query to filter by task title/description */
  search?: string;
  /** Filter by completion status */
  status?: TodoStatus | 'all';
  /** Filter by category */
  category?: TodoCategory | 'all';
  /** Sort field */
  sortBy?: SortField;
  /** Sort order */
  sortOrder?: SortOrder;
}

/**
 * Pagination configuration
 */
export interface PaginationConfig {
  /** Current page number (1-indexed) */
  page: number;
  /** Number of items per page */
  pageSize: number;
  /** Total number of items */
  total: number;
}

/**
 * Paginated response wrapper
 */
export interface PaginatedResponse<T> {
  /** Array of items for current page */
  data: T[];
  /** Pagination metadata */
  pagination: PaginationConfig;
}

/**
 * Base Todo interface
 * This represents the core structure of a todo item
 */
export interface Todo {
  /** Unique identifier for the todo item */
  id: string;
  /** Task title/description */
  title: string;
  /** Optional detailed description */
  description?: string;
  /** Completion status */
  status: TodoStatus;
  /** Task category */
  category: TodoCategory;
  /** Due date (ISO string format) */
  dueDate: string | null;
  /** Creation timestamp (ISO string format) */
  createdAt: string;
  /** Last update timestamp (ISO string format) */
  updatedAt: string;
  /** Optional priority level (1-5, where 5 is highest) */
  priority?: number;
}

/**
 * DTO (Data Transfer Object) for creating a new todo
 * Excludes auto-generated fields like id, createdAt, updatedAt
 */
export type CreateTodoDTO = Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>;

/**
 * DTO for updating an existing todo
 * All fields are optional except id
 */
export type UpdateTodoDTO = Partial<Omit<Todo, 'id' | 'createdAt'>> & {
  id: string;
};

/**
 * Import/Export related types
 */

/**
 * CSV/Excel row structure for bulk import
 */
export interface TodoImportRow {
  title: string;
  description?: string;
  category: string;
  dueDate?: string;
  status?: string;
  priority?: string;
}

/**
 * Export options
 */
export interface ExportOptions {
  /** Include completed tasks */
  includeCompleted: boolean;
  /** Include pending tasks */
  includePending: boolean;
  /** Filter by category */
  category?: TodoCategory | 'all';
  /** Date range filter */
  dateRange?: {
    start: string;
    end: string;
  };
}

