/**
 * Todo Service
 * 
 * Service Layer - Business Logic
 * 
 * The service layer contains business logic and orchestrates operations
 * between repositories and other services. This is where you implement:
 * - Complex business rules
 * - Transaction management
 * - Cross-cutting concerns (logging, validation, etc.)
 * - Business workflows
 * 
 * Best Practices:
 * - Keep services focused on business logic
 * - Services should be stateless
 * - Use repositories for data access
 * - Handle errors and throw meaningful exceptions
 * - Services can call other services
 */

import type {
  Todo,
  CreateTodoDTO,
  UpdateTodoDTO,
  TodoFilters,
  PaginatedResponse,
  ExportOptions,
  TodoImportRow,
} from '../types/todo';
import { todoRepository } from '../repositories/todo.repository';
import { TodoModel } from '../models/todo.model';
import { exportTodos, importTodos } from '../lib/db';

/**
 * Todo Service Class
 * 
 * Handles all business logic related to todos
 */
export class TodoService {
  /**
   * Gets all todos with optional filtering and pagination
   * 
   * @param filters - Filter criteria
   * @param page - Page number (default: 1)
   * @param pageSize - Items per page (default: 10)
   * @returns Promise resolving to paginated todos
   */
  async getTodos(
    filters: TodoFilters = {},
    page: number = 1,
    pageSize: number = 10
  ): Promise<PaginatedResponse<Todo>> {
    // Validate pagination parameters
    if (page < 1) {
      throw new Error('Page number must be greater than 0');
    }
    if (pageSize < 1 || pageSize > 100) {
      throw new Error('Page size must be between 1 and 100');
    }

    return await todoRepository.findFilteredAndPaginated(filters, page, pageSize);
  }

  /**
   * Gets all todos with optional filtering (no pagination)
   * Useful for calendar view or export where all todos are needed
   * 
   * @param filters - Filter criteria
   * @returns Promise resolving to array of todos
   */
  async getAllTodos(filters: TodoFilters = {}): Promise<Todo[]> {
    const allTodos = await todoRepository.findAll();
    return todoRepository.filter(allTodos, filters);
  }

  /**
   * Gets a single todo by ID
   * 
   * @param id - Todo ID
   * @returns Promise resolving to todo
   * @throws Error if todo not found
   */
  async getTodoById(id: string): Promise<Todo> {
    const todo = await todoRepository.findById(id);
    if (!todo) {
      throw new Error(`Todo with id ${id} not found`);
    }
    return todo;
  }

  /**
   * Creates a new todo
   * 
   * @param data - Todo data
   * @returns Promise resolving to created todo
   */
  async createTodo(data: CreateTodoDTO): Promise<Todo> {
    // Business logic: Set default values
    const todoData: CreateTodoDTO = {
      title: data.title,
      description: data.description,
      status: data.status || 'pending',
      category: data.category,
      dueDate: data.dueDate || null,
      priority: data.priority || 3,
    };

    return await todoRepository.create(todoData);
  }

  /**
   * Updates an existing todo
   * 
   * @param data - Update data (must include id)
   * @returns Promise resolving to updated todo
   */
  async updateTodo(data: UpdateTodoDTO): Promise<Todo> {
    if (!data.id) {
      throw new Error('Todo ID is required for update');
    }

    const { id, ...updates } = data;
    return await todoRepository.update(id, updates);
  }

  /**
   * Deletes a todo
   * 
   * @param id - Todo ID to delete
   */
  async deleteTodo(id: string): Promise<void> {
    // Check if todo exists
    const todo = await todoRepository.findById(id);
    if (!todo) {
      throw new Error(`Todo with id ${id} not found`);
    }

    await todoRepository.delete(id);
  }

  /**
   * Toggles todo completion status
   * 
   * @param id - Todo ID
   * @returns Promise resolving to updated todo
   */
  async toggleTodoStatus(id: string): Promise<Todo> {
    const todo = await this.getTodoById(id);
    const newStatus = todo.status === 'completed' ? 'pending' : 'completed';
    return await this.updateTodo({ id, status: newStatus });
  }

  /**
   * Marks todo as completed
   * 
   * @param id - Todo ID
   * @returns Promise resolving to updated todo
   */
  async completeTodo(id: string): Promise<Todo> {
    return await this.updateTodo({ id, status: 'completed' });
  }

  /**
   * Marks todo as pending
   * 
   * @param id - Todo ID
   * @returns Promise resolving to updated todo
   */
  async uncompleteTodo(id: string): Promise<Todo> {
    return await this.updateTodo({ id, status: 'pending' });
  }

  /**
   * Gets todos by category
   * 
   * @param category - Category to filter by
   * @returns Promise resolving to array of todos
   */
  async getTodosByCategory(category: string): Promise<Todo[]> {
    return await todoRepository.findByCategory(category);
  }

  /**
   * Gets overdue todos
   * 
   * @returns Promise resolving to array of overdue todos
   */
  async getOverdueTodos(): Promise<Todo[]> {
    return await todoRepository.findOverdue();
  }

  /**
   * Gets todos due soon (within 24 hours)
   * 
   * @returns Promise resolving to array of todos due soon
   */
  async getTodosDueSoon(): Promise<Todo[]> {
    const todos = await todoRepository.findAll();
    return todos.filter(todo => TodoModel.isDueSoon(todo));
  }

  /**
   * Imports todos from CSV/Excel data
   * 
   * @param rows - Array of import rows
   * @returns Promise resolving to array of created todos
   */
  async importTodos(rows: TodoImportRow[]): Promise<Todo[]> {
    if (!rows || rows.length === 0) {
      throw new Error('No data to import');
    }

    const todosToCreate: CreateTodoDTO[] = [];

    for (const row of rows) {
      // Validate required fields
      if (!row.title || !row.category) {
        console.warn(`Skipping row: missing required fields`, row);
        continue;
      }

      // Map import row to CreateTodoDTO
      const todoData: CreateTodoDTO = {
        title: row.title.trim(),
        description: row.description?.trim(),
        category: row.category as any, // Will be validated by model
        status: (row.status?.toLowerCase() === 'completed' ? 'completed' : 'pending') as any,
        dueDate: row.dueDate || null,
        priority: row.priority ? parseInt(row.priority, 10) : 3,
      };

      // Validate using model
      try {
        TodoModel.validate(todoData);
        todosToCreate.push(todoData);
      } catch (error) {
        console.warn(`Skipping invalid row:`, error, row);
      }
    }

    if (todosToCreate.length === 0) {
      throw new Error('No valid todos to import');
    }

    return await todoRepository.bulkCreate(todosToCreate);
  }

  /**
   * Exports todos based on options
   * 
   * @param options - Export options
   * @returns Promise resolving to JSON string
   */
  async exportTodos(options: ExportOptions = { includeCompleted: true, includePending: true }): Promise<string> {
    let todos = await todoRepository.findAll();

    // Apply filters
    if (!options.includeCompleted) {
      todos = todos.filter(todo => todo.status === 'pending');
    }
    if (!options.includePending) {
      todos = todos.filter(todo => todo.status === 'completed');
    }
    if (options.category && options.category !== 'all') {
      todos = todos.filter(todo => todo.category === options.category);
    }
    if (options.dateRange) {
      const start = new Date(options.dateRange.start);
      const end = new Date(options.dateRange.end);
      todos = todos.filter(todo => {
        if (!todo.dueDate) return false;
        const dueDate = new Date(todo.dueDate);
        return dueDate >= start && dueDate <= end;
      });
    }

    return JSON.stringify(todos, null, 2);
  }

  /**
   * Gets statistics about todos
   * 
   * @returns Promise resolving to statistics object
   */
  async getStatistics(): Promise<{
    total: number;
    completed: number;
    pending: number;
    overdue: number;
    dueSoon: number;
    byCategory: Record<string, number>;
  }> {
    const todos = await todoRepository.findAll();
    const completed = todos.filter(t => t.status === 'completed').length;
    const pending = todos.filter(t => t.status === 'pending').length;
    const overdue = todos.filter(t => TodoModel.isOverdue(t)).length;
    const dueSoon = todos.filter(t => TodoModel.isDueSoon(t)).length;

    const byCategory: Record<string, number> = {};
    todos.forEach(todo => {
      byCategory[todo.category] = (byCategory[todo.category] || 0) + 1;
    });

    return {
      total: todos.length,
      completed,
      pending,
      overdue,
      dueSoon,
      byCategory,
    };
  }
}

/**
 * Export singleton instance
 */
export const todoService = new TodoService();

