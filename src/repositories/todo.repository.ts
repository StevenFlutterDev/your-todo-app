/**
 * Todo Repository
 * 
 * Repository Pattern Implementation
 * 
 * The repository pattern abstracts data access logic and provides a clean
 * interface for the service layer. This separation allows you to:
 * - Swap data sources (localStorage, API, database) without changing business logic
 * - Test business logic without real data access
 * - Centralize data access patterns
 * 
 * Best Practices:
 * - Keep repositories focused on data access only
 * - No business logic in repositories
 * - Return domain models, not raw data
 * - Handle data transformation here
 */

import type { Todo, TodoFilters, PaginationConfig, PaginatedResponse } from '../types/todo';
import { todoStorage } from '../lib/db';
import { TodoModel } from '../models/todo.model';

/**
 * Todo Repository Class
 * 
 * Handles all data access operations for todos
 */
export class TodoRepository {
  /**
   * Gets all todos from storage
   * 
   * @returns Promise resolving to array of todos
   */
  async findAll(): Promise<Todo[]> {
    return await todoStorage.getAll();
  }

  /**
   * Gets a single todo by ID
   * 
   * @param id - Todo ID
   * @returns Promise resolving to todo or null if not found
   */
  async findById(id: string): Promise<Todo | null> {
    return await todoStorage.getById(id);
  }

  /**
   * Creates a new todo
   * 
   * @param todoData - Todo data to create
   * @returns Promise resolving to created todo
   */
  async create(todoData: Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>): Promise<Todo> {
    const todo = TodoModel.create(todoData);
    return await todoStorage.create(todo);
  }

  /**
   * Updates an existing todo
   * 
   * @param id - Todo ID
   * @param updates - Partial todo data to update
   * @returns Promise resolving to updated todo
   */
  async update(id: string, updates: Partial<Todo>): Promise<Todo> {
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error(`Todo with id ${id} not found`);
    }

    // Validate updates
    TodoModel.validate(updates);

    // Merge updates with existing todo
    const updated = {
      ...existing,
      ...updates,
      id, // Ensure ID doesn't change
      updatedAt: new Date().toISOString(),
    };

    return await todoStorage.update(updated);
  }

  /**
   * Deletes a todo by ID
   * 
   * @param id - Todo ID to delete
   */
  async delete(id: string): Promise<void> {
    return await todoStorage.delete(id);
  }

  /**
   * Filters todos based on criteria
   * 
   * @param todos - Array of todos to filter
   * @param filters - Filter criteria
   * @returns Filtered array of todos
   */
  filter(todos: Todo[], filters: TodoFilters): Todo[] {
    let filtered = [...todos];

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        todo =>
          todo.title.toLowerCase().includes(searchLower) ||
          todo.description?.toLowerCase().includes(searchLower)
      );
    }

    // Status filter
    if (filters.status && filters.status !== 'all') {
      filtered = filtered.filter(todo => todo.status === filters.status);
    }

    // Category filter
    if (filters.category && filters.category !== 'all') {
      filtered = filtered.filter(todo => todo.category === filters.category);
    }

    // Sorting
    if (filters.sortBy && filters.sortOrder) {
      filtered = TodoModel.sort(filtered, filters.sortBy, filters.sortOrder);
    }

    return filtered;
  }

  /**
   * Paginates todos
   * 
   * @param todos - Array of todos to paginate
   * @param page - Page number (1-indexed)
   * @param pageSize - Number of items per page
   * @returns Paginated response
   */
  paginate(
    todos: Todo[],
    page: number,
    pageSize: number
  ): PaginatedResponse<Todo> {
    const total = todos.length;
    const totalPages = Math.ceil(total / pageSize);
    const currentPage = Math.max(1, Math.min(page, totalPages));
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const data = todos.slice(startIndex, endIndex);

    return {
      data,
      pagination: {
        page: currentPage,
        pageSize,
        total,
      },
    };
  }

  /**
   * Gets filtered and paginated todos
   * 
   * @param filters - Filter criteria
   * @param page - Page number
   * @param pageSize - Items per page
   * @returns Promise resolving to paginated response
   */
  async findFilteredAndPaginated(
    filters: TodoFilters,
    page: number = 1,
    pageSize: number = 10
  ): Promise<PaginatedResponse<Todo>> {
    const allTodos = await this.findAll();
    const filtered = this.filter(allTodos, filters);
    return this.paginate(filtered, page, pageSize);
  }

  /**
   * Bulk creates todos
   * 
   * @param todosData - Array of todo data to create
   * @returns Promise resolving to array of created todos
   */
  async bulkCreate(
    todosData: Array<Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>>
  ): Promise<Todo[]> {
    const created: Todo[] = [];
    for (const todoData of todosData) {
      const todo = await this.create(todoData);
      created.push(todo);
    }
    return created;
  }

  /**
   * Gets todos by category
   * 
   * @param category - Category to filter by
   * @returns Promise resolving to array of todos
   */
  async findByCategory(category: string): Promise<Todo[]> {
    const todos = await this.findAll();
    return todos.filter(todo => todo.category === category);
  }

  /**
   * Gets todos by status
   * 
   * @param status - Status to filter by
   * @returns Promise resolving to array of todos
   */
  async findByStatus(status: 'pending' | 'completed'): Promise<Todo[]> {
    const todos = await this.findAll();
    return todos.filter(todo => todo.status === status);
  }

  /**
   * Gets overdue todos
   * 
   * @returns Promise resolving to array of overdue todos
   */
  async findOverdue(): Promise<Todo[]> {
    const todos = await this.findAll();
    return todos.filter(todo => TodoModel.isOverdue(todo));
  }
}

/**
 * Export singleton instance
 */
export const todoRepository = new TodoRepository();

