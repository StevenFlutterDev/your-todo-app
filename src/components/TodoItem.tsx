/**
 * TodoItem Component
 * 
 * This component represents a single todo item in the list.
 * It handles display and basic interactions for individual todos.
 * 
 * Component Best Practices:
 * - Keep components focused and single-purpose
 * - Use TypeScript for props
 * - Handle user interactions with callbacks
 * - Make components reusable and composable
 * - Use proper accessibility attributes
 * - Keep styling consistent (using Tailwind CSS)
 */

'use client'; // Required for Next.js client components

import type { Todo, TodoCategory } from '../types/todo';

/**
 * Props for TodoItem component
 */
interface TodoItemProps {
  /** The todo item to display */
  todo: Todo;
  /** Callback when todo is toggled (complete/incomplete) */
  onToggle: (id: string) => void;
  /** Callback when todo is edited */
  onEdit: (id: string) => void;
  /** Callback when todo is deleted */
  onDelete: (id: string) => void;
}

/**
 * Category color mapping
 * Provides visual distinction between categories
 * Includes dark mode variants for proper contrast
 */
const categoryColors: Record<TodoCategory, string> = {
  Work: 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 border-blue-200 dark:border-blue-700',
  Personal: 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 border-green-200 dark:border-green-700',
  Urgent: 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 border-red-200 dark:border-red-700',
  Shopping: 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 border-yellow-200 dark:border-yellow-700',
  Health: 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 border-purple-200 dark:border-purple-700',
};

/**
 * TodoItem Component
 * 
 * Displays a single todo item with:
 * - Checkbox for completion status
 * - Title and description
 * - Category badge
 * - Due date
 * - Action buttons (edit, delete)
 * 
 * @param props - Component props
 * @returns JSX element
 */
export default function TodoItem({ todo, onToggle, onEdit, onDelete }: TodoItemProps) {
  /**
   * Helper function to normalize date to local date (ignoring time)
   * This ensures we compare dates without time components
   */
  const normalizeDate = (date: Date): Date => {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  };

  /**
   * Gets priority indicator
   */
  const getPriorityIndicator = (priority?: number): string => {
    if (!priority) return '';
    return '!'.repeat(priority);
  };

  // ============================================
  // UNIFIED DATE STATUS CHECK
  // All date comparisons in one place since they're mutually exclusive
  // ============================================
  
  /**
   * Determines the due date status for a task
   * Returns a single status since they are mutually exclusive:
   * - overdue: due date is before today
   * - due-today: due date is today
   * - due-tomorrow: due date is tomorrow
   * - upcoming: due date is after tomorrow
   * - null: no due date or task is completed
   * 
   * @param dueDateString - The due date string from the todo
   * @param status - The task status (pending/completed)
   * @returns The date status or null
   */
  const getDueDateStatus = (
    dueDateString: string | null,
    status: 'pending' | 'completed'
  ): 'overdue' | 'due-today' | 'due-tomorrow' | 'upcoming' | null => {
    // If no due date or task is completed, return null
    if (!dueDateString || status === 'completed') {
      return null;
    }

    // Parse and normalize the due date
    let dueDate: Date | null = null;
    if (typeof dueDateString === 'string' && dueDateString.includes('T')) {
      // ISO string with time (e.g., "2026-01-02T00:00:00Z")
      dueDate = normalizeDate(new Date(dueDateString));
    } else if (typeof dueDateString === 'string') {
      // Date string without time (e.g., "2026-01-02") - parse as local date
      const [year, month, day] = dueDateString.split('-').map(Number);
      dueDate = normalizeDate(new Date(year, month - 1, day));
    } else {
      // Already a Date object
      dueDate = normalizeDate(new Date(dueDateString));
    }

    if (!dueDate) return null;

    // Get today and tomorrow dates (normalized)
    const today = normalizeDate(new Date());
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowNormalized = normalizeDate(tomorrow);

    // Compare dates - these checks are mutually exclusive and in priority order
    if (dueDate < today) {
      return 'overdue';
    }
    if (dueDate.getTime() === today.getTime()) {
      return 'due-today';
    }
    if (dueDate.getTime() === tomorrowNormalized.getTime()) {
      return 'due-tomorrow';
    }
    return 'upcoming';
  };

  // Get the due date status (single source of truth)
  const dueDateStatus = getDueDateStatus(todo.dueDate, todo.status);
  
  // Derive boolean flags from status for easier use in JSX
  const isOverdue = dueDateStatus === 'overdue';
  const isDueToday = dueDateStatus === 'due-today';

  /**
   * Formats the due date for display
   * Uses the unified dueDateStatus for consistent logic
   */
  const formatDueDate = (dateString: string | null): string => {
    if (!dateString) return 'No due date';
    
    // Parse the date for display
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid date';

    // Use the unified status to determine display text
    switch (dueDateStatus) {
      case 'overdue':
        return `Overdue: ${date.toLocaleDateString()}`;
      case 'due-today':
        return 'Due today';
      case 'due-tomorrow':
        return 'Due tomorrow';
      case 'upcoming':
      default:
        return date.toLocaleDateString();
    }
  };
  
  const categoryColor = categoryColors[todo.category] || categoryColors.Personal;

  return (
    <div
      className={`
        flex items-start gap-4 p-4 rounded-lg border-2 transition-all
        ${todo.status === 'completed' 
          ? 'bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-700' 
          : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-md dark:hover:shadow-lg'
        }
        ${isOverdue && todo.status === 'pending' ? 'border-red-300 dark:border-red-600 bg-red-50 dark:bg-red-900/30' : ''}
        ${isDueToday && todo.status === 'pending' ? 'border-yellow-300 dark:border-yellow-600 bg-yellow-50 dark:bg-yellow-900/30' : ''}
      `}
      data-testid={`todo-item-${todo.id}`}
    >
      {/* Checkbox */}
      <input
        type="checkbox"
        checked={todo.status === 'completed'}
        onChange={() => onToggle(todo.id)}
        className="mt-1 w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500 cursor-pointer"
        aria-label={`Mark "${todo.title}" as ${todo.status === 'completed' ? 'incomplete' : 'complete'}`}
      />

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Title and Priority */}
        <div className="flex items-start gap-2 mb-1">
          <h3
            className={`
              flex-1 text-lg font-semibold
              ${todo.status === 'completed' 
                ? 'line-through text-gray-500 dark:text-gray-400' 
                : 'text-gray-900 dark:text-gray-100'
              }
            `}
          >
            {todo.title}
            {todo.priority && todo.priority > 3 && (
              <span className="ml-2 text-red-600 dark:text-red-400 font-bold">
                {getPriorityIndicator(todo.priority)}
              </span>
            )}
          </h3>
        </div>

        {/* Description */}
        {todo.description && (
          <p
            className={`
              text-sm mb-2
              ${todo.status === 'completed' 
                ? 'line-through text-gray-400 dark:text-gray-500' 
                : 'text-gray-600 dark:text-gray-300'
              }
            `}
          >
            {todo.description}
          </p>
        )}

        {/* Metadata */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Category Badge */}
          <span
            className={`
              px-2 py-1 rounded-full border font-medium
              ${categoryColor}
            `}
          >
            {todo.category}
          </span>

          {/* Due Date - Always show, even if no due date is set */}
          <span
            className={`
              px-2 py-1 rounded
              ${!todo.dueDate
                ? 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                : isOverdue 
                ? 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 font-semibold' 
                : isDueToday
                ? 'bg-yellow-100 dark:bg-yellow-900/50 text-yellow-700 dark:text-yellow-300 font-semibold'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
              }
            `}
          >
            {formatDueDate(todo.dueDate)}
          </span>

          {/* Created Date */}
          <span className="text-gray-500 dark:text-gray-400">
            Created: {new Date(todo.createdAt).toLocaleDateString()}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        {/* Edit Button */}
        <button
          onClick={() => onEdit(todo.id)}
          className="
            px-3 py-1 text-sm font-medium 
            text-blue-600 dark:text-blue-400
            hover:text-blue-800 dark:hover:text-blue-300 
            hover:bg-blue-50 dark:hover:bg-blue-900/30
            rounded transition-colors
            focus:outline-none focus:ring-2 focus:ring-blue-500
          "
          aria-label={`Edit "${todo.title}"`}
        >
          Edit
        </button>

        {/* Delete Button */}
        <button
          onClick={() => onDelete(todo.id)}
          className="
            px-3 py-1 text-sm font-medium 
            text-red-600 dark:text-red-400
            hover:text-red-800 dark:hover:text-red-300 
            hover:bg-red-50 dark:hover:bg-red-900/30
            rounded transition-colors
            focus:outline-none focus:ring-2 focus:ring-red-500
          "
          aria-label={`Delete "${todo.title}"`}
        >
          Delete
        </button>
      </div>
    </div>
  );
}

