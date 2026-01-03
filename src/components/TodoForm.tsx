/**
 * TodoForm Component
 * 
 * This component provides a form for creating and editing todos.
 * It handles form state, validation, and submission.
 * 
 * Component Best Practices:
 * - Use controlled components for form inputs
 * - Validate input on both client and server
 * - Provide clear error messages
 * - Handle form submission properly
 * - Support both create and edit modes
 */

'use client'; // Required for Next.js client components

import React, { useState, useEffect } from 'react';
import type { Todo, TodoCategory, CreateTodoDTO } from '../types/todo';

/**
 * Props for TodoForm component
 */
interface TodoFormProps {
  /** Existing todo for edit mode (undefined for create mode) */
  todo?: Todo;
  /** Callback when form is submitted */
  onSubmit: (data: CreateTodoDTO) => Promise<void>;
  /** Callback when form is cancelled */
  onCancel?: () => void;
  /** Submit button text */
  submitLabel?: string;
}

/**
 * Available categories
 */
const categories: TodoCategory[] = ['Work', 'Personal', 'Urgent', 'Shopping', 'Health'];

/**
 * TodoForm Component
 * 
 * Provides a form for creating/editing todos with:
 * - Title input (required)
 * - Description textarea (optional)
 * - Category selector
 * - Due date picker
 * - Priority selector
 * - Status selector (for edit mode)
 * 
 * @param props - Component props
 * @returns JSX element
 */
export default function TodoForm({
  todo,
  onSubmit,
  onCancel,
  submitLabel = 'Create Todo',
}: TodoFormProps) {
  const [title, setTitle] = useState<string>(todo?.title || '');
  const [description, setDescription] = useState<string>(todo?.description || '');
  const [category, setCategory] = useState<TodoCategory>(todo?.category || 'Personal');
  const [dueDate, setDueDate] = useState<string>(
    todo?.dueDate ? new Date(todo.dueDate).toISOString().split('T')[0] : ''
  );
  const [priority, setPriority] = useState<number>(todo?.priority || 3);
  const [status, setStatus] = useState<'pending' | 'completed'>(todo?.status || 'pending');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState<boolean>(false);

  /**
   * Validates form data
   */
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) {
      newErrors.title = 'Title is required';
    } else if (title.length > 200) {
      newErrors.title = 'Title must be 200 characters or less';
    }

    if (priority < 1 || priority > 5) {
      newErrors.priority = 'Priority must be between 1 and 5';
    }

    if (dueDate) {
      const date = new Date(dueDate);
      if (isNaN(date.getTime())) {
        newErrors.dueDate = 'Invalid date format';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Handles form submission
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setSubmitting(true);
    try {
      const formData: CreateTodoDTO = {
        title: title.trim(),
        description: description.trim() || undefined,
        category,
        dueDate: dueDate || null,
        priority,
        status: todo ? status : 'pending', // New todos always start as pending
      };

      await onSubmit(formData);

      // Reset form if creating new todo
      if (!todo) {
        setTitle('');
        setDescription('');
        setCategory('Personal');
        setDueDate('');
        setPriority(3);
        setStatus('pending');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      setErrors({ submit: error instanceof Error ? error.message : 'Failed to save todo' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Title */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Title <span className="text-red-500 dark:text-red-400">*</span>
        </label>
        <input
          type="text"
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={`
            w-full px-3 py-2 border rounded-md
            bg-white dark:bg-gray-700
            text-gray-900 dark:text-gray-100
            placeholder-gray-400 dark:placeholder-gray-500
            focus:outline-none focus:ring-2 focus:ring-blue-500
            ${errors.title ? 'border-red-500 dark:border-red-400' : 'border-gray-300 dark:border-gray-600'}
          `}
          placeholder="Enter todo title"
          required
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.title}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Description
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="
            w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md
            bg-white dark:bg-gray-700
            text-gray-900 dark:text-gray-100
            placeholder-gray-400 dark:placeholder-gray-500
            focus:outline-none focus:ring-2 focus:ring-blue-500
          "
          placeholder="Enter todo description (optional)"
        />
      </div>

      {/* Category and Priority Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Category */}
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Category
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value as TodoCategory)}
            className="
              w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md
              bg-white dark:bg-gray-700
              text-gray-900 dark:text-gray-100
              focus:outline-none focus:ring-2 focus:ring-blue-500
            "
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Priority */}
        <div>
          <label htmlFor="priority" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Priority (1-5)
          </label>
          <input
            type="number"
            id="priority"
            min="1"
            max="5"
            value={priority}
            onChange={(e) => setPriority(Number(e.target.value))}
            className={`
              w-full px-3 py-2 border rounded-md
              bg-white dark:bg-gray-700
              text-gray-900 dark:text-gray-100
              focus:outline-none focus:ring-2 focus:ring-blue-500
              ${errors.priority ? 'border-red-500 dark:border-red-400' : 'border-gray-300 dark:border-gray-600'}
            `}
          />
          {errors.priority && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.priority}</p>
          )}
        </div>
      </div>

      {/* Due Date and Status Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Due Date */}
        <div>
          <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Due Date
          </label>
          <input
            type="date"
            id="dueDate"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className={`
              w-full px-3 py-2 border rounded-md
              bg-white dark:bg-gray-700
              text-gray-900 dark:text-gray-100
              focus:outline-none focus:ring-2 focus:ring-blue-500
              ${errors.dueDate ? 'border-red-500 dark:border-red-400' : 'border-gray-300 dark:border-gray-600'}
            `}
          />
          {errors.dueDate && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.dueDate}</p>
          )}
        </div>

        {/* Status (only for edit mode) */}
        {todo && (
          <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Status
            </label>
            <select
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value as 'pending' | 'completed')}
              className="
                w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md
                bg-white dark:bg-gray-700
                text-gray-900 dark:text-gray-100
                focus:outline-none focus:ring-2 focus:ring-blue-500
              "
            >
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        )}
      </div>

      {/* Submit Error */}
      {errors.submit && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md p-3">
          <p className="text-sm text-red-600 dark:text-red-400">{errors.submit}</p>
        </div>
      )}

      {/* Form Actions */}
      <div className="flex gap-3 pt-4">
        <button
          type="submit"
          disabled={submitting}
          className="
            flex-1 px-4 py-2 bg-blue-600 dark:bg-blue-700 text-white rounded-md
            hover:bg-blue-700 dark:hover:bg-blue-600 
            focus:outline-none focus:ring-2 focus:ring-blue-500
            disabled:opacity-50 disabled:cursor-not-allowed
            font-medium transition-colors
          "
        >
          {submitting ? 'Saving...' : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="
              px-4 py-2 bg-gray-200 dark:bg-gray-700 
              text-gray-700 dark:text-gray-300 rounded-md
              hover:bg-gray-300 dark:hover:bg-gray-600 
              focus:outline-none focus:ring-2 focus:ring-gray-500
              font-medium transition-colors
            "
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

