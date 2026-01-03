/**
 * Todo Domain Model
 * 
 * This file contains the domain model for Todo entities. Domain models represent
 * the core business logic and validation rules for entities in your application.
 * 
 * Best Practices:
 * - Keep business logic in models, not in components
 * - Validate data at the model level
 * - Use models to ensure data integrity
 * - Models should be framework-agnostic (no React/Next.js dependencies)
 */

import type { Todo, TodoCategory, TodoStatus, CreateTodoDTO } from '../types/todo';

/**
 * Todo Model Class
 * 
 * Encapsulates todo business logic and validation.
 * This is a domain model that can be used across the application.
 */
export class TodoModel {
  /**
   * Creates a new Todo instance with validation
   * 
   * @param data - Todo data to create
   * @returns Validated Todo object
   * @throws Error if validation fails
   */
  static create(data: CreateTodoDTO): Todo {
    // Validate required fields
    if (!data.title || data.title.trim().length === 0) {
      throw new Error('Todo title is required');
    }

    if (data.title.length > 200) {
      throw new Error('Todo title must be 200 characters or less');
    }

    // Validate category
    const validCategories: TodoCategory[] = ['Work', 'Personal', 'Urgent', 'Shopping', 'Health'];
    if (!validCategories.includes(data.category)) {
      throw new Error(`Invalid category. Must be one of: ${validCategories.join(', ')}`);
    }

    // Validate due date if provided
    if (data.dueDate) {
      const dueDate = new Date(data.dueDate);
      if (isNaN(dueDate.getTime())) {
        throw new Error('Invalid due date format');
      }
    }

    // Validate priority if provided
    if (data.priority !== undefined) {
      if (data.priority < 1 || data.priority > 5) {
        throw new Error('Priority must be between 1 and 5');
      }
    }

    // Generate ID (in production, use UUID library)
    const id = this.generateId();

    // Create todo object
    const now = new Date().toISOString();
    return {
      id,
      title: data.title.trim(),
      description: data.description?.trim(),
      status: data.status || 'pending',
      category: data.category,
      dueDate: data.dueDate || null,
      createdAt: now,
      updatedAt: now,
      priority: data.priority || 3,
    };
  }

  /**
   * Validates a todo update
   * 
   * @param todo - Todo to validate
   * @returns true if valid, throws error if invalid
   */
  static validate(todo: Partial<Todo>): boolean {
    if (todo.title !== undefined) {
      if (todo.title.trim().length === 0) {
        throw new Error('Todo title cannot be empty');
      }
      if (todo.title.length > 200) {
        throw new Error('Todo title must be 200 characters or less');
      }
    }

    if (todo.category !== undefined) {
      const validCategories: TodoCategory[] = ['Work', 'Personal', 'Urgent', 'Shopping', 'Health'];
      if (!validCategories.includes(todo.category)) {
        throw new Error(`Invalid category. Must be one of: ${validCategories.join(', ')}`);
      }
    }

    if (todo.dueDate !== undefined && todo.dueDate !== null) {
      const dueDate = new Date(todo.dueDate);
      if (isNaN(dueDate.getTime())) {
        throw new Error('Invalid due date format');
      }
    }

    if (todo.priority !== undefined) {
      if (todo.priority < 1 || todo.priority > 5) {
        throw new Error('Priority must be between 1 and 5');
      }
    }

    return true;
  }

  /**
   * Checks if a todo is overdue
   * 
   * @param todo - Todo to check
   * @returns true if overdue, false otherwise
   */
  static isOverdue(todo: Todo): boolean {
    if (!todo.dueDate || todo.status === 'completed') {
      return false;
    }
    const dueDate = new Date(todo.dueDate);
    const now = new Date();
    return dueDate < now;
  }

  /**
   * Checks if a todo is due soon (within next 24 hours)
   * 
   * @param todo - Todo to check
   * @returns true if due soon, false otherwise
   */
  static isDueSoon(todo: Todo): boolean {
    if (!todo.dueDate || todo.status === 'completed') {
      return false;
    }
    const dueDate = new Date(todo.dueDate);
    const now = new Date();
    const hoursUntilDue = (dueDate.getTime() - now.getTime()) / (1000 * 60 * 60);
    return hoursUntilDue > 0 && hoursUntilDue <= 24;
  }

  /**
   * Generates a unique ID for a todo
   * In production, use a proper UUID library like 'uuid'
   * 
   * @returns Unique ID string
   */
  private static generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Sorts todos by a given field
   * 
   * @param todos - Array of todos to sort
   * @param field - Field to sort by
   * @param order - Sort order (asc/desc)
   * @returns Sorted array
   */
  static sort(todos: Todo[], field: 'dueDate' | 'createdAt' | 'title' | 'category', order: 'asc' | 'desc'): Todo[] {
    const sorted = [...todos].sort((a, b) => {
      let comparison = 0;

      switch (field) {
        case 'dueDate':
          const dateA = a.dueDate ? new Date(a.dueDate).getTime() : 0;
          const dateB = b.dueDate ? new Date(b.dueDate).getTime() : 0;
          comparison = dateA - dateB;
          break;
        case 'createdAt':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'category':
          comparison = a.category.localeCompare(b.category);
          break;
      }

      return order === 'asc' ? comparison : -comparison;
    });

    return sorted;
  }
}

