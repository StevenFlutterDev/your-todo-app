/**
 * Custom React Hooks
 * 
 * Custom hooks encapsulate React logic and state management.
 * They allow you to reuse stateful logic across components.
 * 
 * Best Practices:
 * - Keep hooks focused on a single responsibility
 * - Return consistent data structures
 * - Handle loading and error states
 * - Use proper TypeScript types
 * - Consider memoization for expensive operations
 * 
 * This hook provides a clean interface for components to interact
 * with the todo service layer.
 */

'use client'; // Required for Next.js client components

import { useState, useEffect, useCallback } from 'react';
import type { Todo, CreateTodoDTO, UpdateTodoDTO, TodoFilters, PaginatedResponse } from '../types/todo';
import { todoService } from '../services/todo.service';

/**
 * Hook return type
 */
interface UseTodosReturn {
  /** Array of todos for current page */
  todos: Todo[];
  /** Loading state */
  loading: boolean;
  /** Error message if any */
  error: string | null;
  /** Pagination information */
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  /** Refresh todos from storage */
  refresh: () => Promise<void>;
  /** Create a new todo */
  createTodo: (data: CreateTodoDTO) => Promise<Todo>;
  /** Update an existing todo */
  updateTodo: (data: UpdateTodoDTO) => Promise<Todo>;
  /** Delete a todo */
  deleteTodo: (id: string) => Promise<void>;
  /** Toggle todo completion status */
  toggleTodo: (id: string) => Promise<void>;
  /** Update filters */
  setFilters: (filters: TodoFilters) => void;
  /** Update pagination */
  setPagination: (page: number, pageSize: number) => void;
}

/**
 * Custom hook for managing todos
 * 
 * This hook provides a complete interface for todo management including:
 * - Fetching todos with filtering and pagination
 * - CRUD operations
 * - Loading and error states
 * 
 * @param initialFilters - Initial filter configuration
 * @param initialPage - Initial page number (default: 1)
 * @param initialPageSize - Initial page size (default: 10)
 * @returns Hook interface with todos, operations, and state
 * 
 * @example
 * ```tsx
 * const { todos, loading, createTodo, deleteTodo } = useTodos();
 * ```
 */
export function useTodos(
  initialFilters: TodoFilters = {},
  initialPage: number = 1,
  initialPageSize: number = 10
): UseTodosReturn {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<TodoFilters>(initialFilters);
  const [page, setPage] = useState<number>(initialPage);
  const [pageSize, setPageSize] = useState<number>(initialPageSize);
  const [pagination, setPaginationState] = useState<{
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  }>({
    page: initialPage,
    pageSize: initialPageSize,
    total: 0,
    totalPages: 0,
  });

  /**
   * Fetches todos from the service
   */
  const fetchTodos = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response: PaginatedResponse<Todo> = await todoService.getTodos(
        filters,
        page,
        pageSize
      );

      setTodos(response.data);
      setPaginationState({
        page: response.pagination.page,
        pageSize: response.pagination.pageSize,
        total: response.pagination.total,
        totalPages: Math.ceil(response.pagination.total / response.pagination.pageSize),
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch todos';
      setError(errorMessage);
      console.error('Error fetching todos:', err);
    } finally {
      setLoading(false);
    }
  }, [filters, page, pageSize]);

  /**
   * Initial fetch and refetch when dependencies change
   */
  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  /**
   * Creates a new todo
   */
  const createTodo = useCallback(
    async (data: CreateTodoDTO): Promise<Todo> => {
      try {
        setError(null);
        const newTodo = await todoService.createTodo(data);
        await fetchTodos(); // Refresh list
        return newTodo;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to create todo';
        setError(errorMessage);
        throw err;
      }
    },
    [fetchTodos]
  );

  /**
   * Updates an existing todo
   */
  const updateTodo = useCallback(
    async (data: UpdateTodoDTO): Promise<Todo> => {
      try {
        setError(null);
        const updated = await todoService.updateTodo(data);
        await fetchTodos(); // Refresh list
        return updated;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to update todo';
        setError(errorMessage);
        throw err;
      }
    },
    [fetchTodos]
  );

  /**
   * Deletes a todo
   */
  const deleteTodo = useCallback(
    async (id: string): Promise<void> => {
      try {
        setError(null);
        await todoService.deleteTodo(id);
        await fetchTodos(); // Refresh list
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to delete todo';
        setError(errorMessage);
        throw err;
      }
    },
    [fetchTodos]
  );

  /**
   * Toggles todo completion status
   */
  const toggleTodo = useCallback(
    async (id: string): Promise<void> => {
      try {
        setError(null);
        await todoService.toggleTodoStatus(id);
        await fetchTodos(); // Refresh list
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to toggle todo';
        setError(errorMessage);
        throw err;
      }
    },
    [fetchTodos]
  );

  /**
   * Updates filters and resets to page 1
   */
  const handleSetFilters = useCallback((newFilters: TodoFilters) => {
    setFilters(newFilters);
    setPage(1); // Reset to first page when filters change
  }, []);

  /**
   * Updates pagination
   */
  const handleSetPagination = useCallback((newPage: number, newPageSize: number) => {
    setPage(newPage);
    setPageSize(newPageSize);
  }, []);

  return {
    todos,
    loading,
    error,
    pagination,
    refresh: fetchTodos,
    createTodo,
    updateTodo,
    deleteTodo,
    toggleTodo,
    setFilters: handleSetFilters,
    setPagination: handleSetPagination,
  };
}

/**
 * Hook for managing a single todo
 * 
 * Useful for detail views or edit forms
 * 
 * @param id - Todo ID
 * @returns Hook interface with single todo and operations
 */
export function useTodo(id: string | null) {
  const [todo, setTodo] = useState<Todo | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTodo = useCallback(async () => {
    if (!id) {
      setTodo(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const fetched = await todoService.getTodoById(id);
      setTodo(fetched);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch todo';
      setError(errorMessage);
      setTodo(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTodo();
  }, [fetchTodo]);

  return { todo, loading, error, refresh: fetchTodo };
}

