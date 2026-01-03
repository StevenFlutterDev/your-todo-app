/**
 * Database / Storage Layer
 * 
 * This file handles data persistence for the todo application.
 * Since we're using local storage, this acts as a simple in-memory store
 * that syncs with localStorage.
 * 
 * Best Practices:
 * - Abstract storage implementation so it can be swapped (localStorage, IndexedDB, API)
 * - Handle errors gracefully
 * - Provide type-safe interfaces
 * - Consider data migration strategies
 * 
 * Future Enhancements:
 * - Migrate to IndexedDB for larger datasets
 * - Add data encryption for sensitive tasks
 * - Implement data backup/restore
 * - Add data versioning
 */

import type { Todo } from '../types/todo';

/**
 * Storage key for todos in localStorage
 */
const STORAGE_KEY = 'todo-app-todos';

/**
 * In-memory cache for todos
 * This provides fast access and reduces localStorage reads
 */
let todosCache: Todo[] | null = null;

/**
 * Storage interface - allows swapping implementations
 */
export interface TodoStorage {
  getAll(): Promise<Todo[]>;
  getById(id: string): Promise<Todo | null>;
  create(todo: Todo): Promise<Todo>;
  update(todo: Todo): Promise<Todo>;
  delete(id: string): Promise<void>;
  clear(): Promise<void>;
}

/**
 * LocalStorage implementation of TodoStorage
 */
class LocalStorageTodoStorage implements TodoStorage {
  /**
   * Loads all todos from localStorage
   * 
   * @returns Promise resolving to array of todos
   */
  async getAll(): Promise<Todo[]> {
    // Return cached data if available
    if (todosCache !== null) {
      return todosCache;
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        todosCache = [];
        return [];
      }

      const todos = JSON.parse(stored) as Todo[];
      // Validate data structure
      if (!Array.isArray(todos)) {
        console.warn('Invalid data in localStorage, resetting...');
        todosCache = [];
        this.save([]);
        return [];
      }

      todosCache = todos;
      return todos;
    } catch (error) {
      console.error('Error loading todos from localStorage:', error);
      todosCache = [];
      return [];
    }
  }

  /**
   * Gets a single todo by ID
   * 
   * @param id - Todo ID
   * @returns Promise resolving to todo or null if not found
   */
  async getById(id: string): Promise<Todo | null> {
    const todos = await this.getAll();
    return todos.find(todo => todo.id === id) || null;
  }

  /**
   * Creates a new todo
   * 
   * @param todo - Todo to create
   * @returns Promise resolving to created todo
   */
  async create(todo: Todo): Promise<Todo> {
    const todos = await this.getAll();
    todos.push(todo);
    await this.save(todos);
    return todo;
  }

  /**
   * Updates an existing todo
   * 
   * @param todo - Updated todo
   * @returns Promise resolving to updated todo
   */
  async update(todo: Todo): Promise<Todo> {
    const todos = await this.getAll();
    const index = todos.findIndex(t => t.id === todo.id);
    
    if (index === -1) {
      throw new Error(`Todo with id ${todo.id} not found`);
    }

    todos[index] = { ...todo, updatedAt: new Date().toISOString() };
    await this.save(todos);
    return todos[index];
  }

  /**
   * Deletes a todo by ID
   * 
   * @param id - Todo ID to delete
   */
  async delete(id: string): Promise<void> {
    const todos = await this.getAll();
    const filtered = todos.filter(todo => todo.id !== id);
    await this.save(filtered);
  }

  /**
   * Clears all todos
   */
  async clear(): Promise<void> {
    todosCache = [];
    await this.save([]);
  }

  /**
   * Saves todos to localStorage
   * 
   * @param todos - Todos to save
   */
  private async save(todos: Todo[]): Promise<void> {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
      todosCache = todos;
    } catch (error) {
      console.error('Error saving todos to localStorage:', error);
      // Handle quota exceeded error
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        throw new Error('Storage quota exceeded. Please delete some todos.');
      }
      throw error;
    }
  }
}

/**
 * Export singleton instance
 * This ensures we have a single source of truth for storage
 */
export const todoStorage: TodoStorage = new LocalStorageTodoStorage();

/**
 * Utility function to clear cache
 * Useful for testing or when you need to force a reload
 */
export function clearCache(): void {
  todosCache = null;
}

/**
 * Utility function to export todos as JSON
 * Useful for backup/export functionality
 */
export async function exportTodos(): Promise<string> {
  const todos = await todoStorage.getAll();
  return JSON.stringify(todos, null, 2);
}

/**
 * Utility function to import todos from JSON
 * Useful for restore/import functionality
 * 
 * @param jsonData - JSON string containing todos
 * @returns Promise resolving to number of imported todos
 */
export async function importTodos(jsonData: string): Promise<number> {
  try {
    const todos = JSON.parse(jsonData) as Todo[];
    if (!Array.isArray(todos)) {
      throw new Error('Invalid data format');
    }

    // Validate each todo has required fields
    for (const todo of todos) {
      if (!todo.id || !todo.title || !todo.category) {
        throw new Error('Invalid todo data: missing required fields');
      }
    }

    // Clear existing and import new
    await todoStorage.clear();
    for (const todo of todos) {
      await todoStorage.create(todo);
    }

    clearCache();
    return todos.length;
  } catch (error) {
    console.error('Error importing todos:', error);
    throw new Error('Failed to import todos. Please check the file format.');
  }
}

