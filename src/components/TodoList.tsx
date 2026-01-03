/**
 * TodoList Component
 * 
 * This component displays a list of todos with pagination controls.
 * It orchestrates the display of multiple TodoItem components.
 * 
 * Component Best Practices:
 * - Handle loading and error states
 * - Provide user feedback
 * - Use proper list semantics (ul/li or div with role)
 * - Implement pagination UI
 * - Make it accessible
 */

'use client'; // Required for Next.js client components

import TodoItem from './TodoItem';
import type { Todo } from '../types/todo';

/**
 * Props for TodoList component
 */
interface TodoListProps {
  /** Array of todos to display */
  todos: Todo[];
  /** Loading state */
  loading?: boolean;
  /** Error message if any */
  error?: string | null;
  /** Callback when todo is toggled */
  onToggle: (id: string) => void;
  /** Callback when todo is edited */
  onEdit: (id: string) => void;
  /** Callback when todo is deleted */
  onDelete: (id: string) => void;
  /** Pagination information */
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  /** Callback when page changes */
  onPageChange?: (page: number) => void;
  /** Callback when page size changes */
  onPageSizeChange?: (pageSize: number) => void;
}

/**
 * TodoList Component
 * 
 * Displays a list of todos with:
 * - Loading state
 * - Error handling
 * - Empty state
 * - Pagination controls
 * 
 * @param props - Component props
 * @returns JSX element
 */
export default function TodoList({
  todos,
  loading = false,
  error = null,
  onToggle,
  onEdit,
  onDelete,
  pagination,
  onPageChange,
  onPageSizeChange,
}: TodoListProps) {
  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 dark:border-blue-400 mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading todos...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
        <div className="flex items-center gap-2">
          <span className="text-red-600 dark:text-red-400 font-semibold">Error:</span>
          <span className="text-red-700 dark:text-red-300">{error}</span>
        </div>
      </div>
    );
  }

  // Empty state
  if (todos.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 dark:text-gray-500 mb-2">
          <svg
            className="mx-auto h-12 w-12"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">No todos found</h3>
        <p className="text-gray-600 dark:text-gray-400">Get started by creating your first todo item!</p>
      </div>
    );
  }

  /**
   * Renders display count selector
   */
  const renderDisplayCountSelector = () => {
    if (!pagination || !onPageSizeChange) return null;

    return (
      <div className="flex items-center justify-end gap-2 pb-4 border-b border-gray-200 dark:border-gray-700">
        <label 
          htmlFor="display-count" 
          className="text-sm text-gray-700 dark:text-gray-300 font-medium"
        >
          Display Count:
        </label>
        <select
          id="display-count"
          value={pagination.pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
          className="
            px-3 py-1.5 border border-gray-300 dark:border-gray-600 
            bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100
            rounded-md
            focus:outline-none focus:ring-2 focus:ring-blue-500
            text-sm font-medium
            cursor-pointer
          "
        >
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={15}>15</option>
          <option value={20}>20</option>
        </select>
      </div>
    );
  };

  /**
   * Renders pagination controls
   */
  const renderPaginationControls = (position: 'top' | 'bottom') => {
    if (!pagination || pagination.totalPages <= 1) return null;

    return (
      <div 
        className={`flex flex-col sm:flex-row items-center justify-between gap-4 ${
          position === 'top' 
            ? 'pb-4 border-b border-gray-200 dark:border-gray-700' 
            : 'pt-4 border-t border-gray-200 dark:border-gray-700'
        }`}
      >
        {/* Page Info */}
        <div className="text-sm text-gray-700 dark:text-gray-300">
          Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
        </div>

        {/* Page Navigation */}
        {onPageChange && (
          <div className="flex gap-2">
            <button
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
              className="
                px-4 py-2 text-sm font-medium rounded-md
                bg-white dark:bg-gray-700 
                border border-gray-300 dark:border-gray-600
                text-gray-700 dark:text-gray-300
                disabled:opacity-50 disabled:cursor-not-allowed
                hover:bg-gray-50 dark:hover:bg-gray-600
                focus:outline-none focus:ring-2 focus:ring-blue-500
                transition-colors
              "
            >
              Previous
            </button>
            <button
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              className="
                px-4 py-2 text-sm font-medium rounded-md
                bg-white dark:bg-gray-700 
                border border-gray-300 dark:border-gray-600
                text-gray-700 dark:text-gray-300
                disabled:opacity-50 disabled:cursor-not-allowed
                hover:bg-gray-50 dark:hover:bg-gray-600
                focus:outline-none focus:ring-2 focus:ring-blue-500
                transition-colors
              "
            >
              Next
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Display Count Selector - Always visible at top */}
      {renderDisplayCountSelector()}

      {/* Top Pagination Controls - Only when pagination is needed */}
      {renderPaginationControls('top')}

      {/* Todo Items */}
      <div className="space-y-3" role="list">
        {todos.map((todo) => (
          <div key={todo.id} role="listitem">
            <TodoItem
              todo={todo}
              onToggle={onToggle}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </div>
        ))}
      </div>

      {/* Bottom Pagination Controls - Only when pagination is needed */}
      {renderPaginationControls('bottom')}
    </div>
  );
}

