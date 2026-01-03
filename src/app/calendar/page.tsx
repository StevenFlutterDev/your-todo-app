/**
 * Calendar Page - /calendar
 * 
 * This page displays todos in a calendar view based on their due dates.
 * Todos without due dates are ignored.
 * Users can drag and drop todos to different dates to update their due dates.
 * 
 * Features:
 * - Monthly calendar view
 * - Display todos on their due dates
 * - Drag and drop to change due dates
 * - Category color coding
 * - Filter by category
 */

'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  format,
  parseISO,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
  isToday,
  parse,
  isValid,
} from 'date-fns';
import { useTodos } from '../../hooks/useTodos';
import type { Todo, TodoCategory } from '../../types/todo';

/**
 * Category color mapping
 */
const categoryColors: Record<TodoCategory, string> = {
  Work: '#3B82F6', // Blue
  Personal: '#10B981', // Green
  Urgent: '#EF4444', // Red
  Shopping: '#F59E0B', // Amber
  Health: '#8B5CF6', // Purple
};

/**
 * Parse a date string that could be in various formats
 * Handles both ISO strings and YYYY-MM-DD format
 * Returns a Date object normalized to local time (no time component)
 */
function parseDateString(dateString: string): Date | null {
  if (!dateString || typeof dateString !== 'string') return null;

  try {
    // Try parsing as YYYY-MM-DD format first (from HTML date input)
    // This is the most common format and should be parsed as local date
    if (dateString.match(/^\d{4}-\d{2}-\d{2}$/)) {
      const [year, month, day] = dateString.split('-').map(Number);
      const date = new Date(year, month - 1, day); // month is 0-indexed
      if (isValid(date)) {
        // Normalize to start of day in local time
        return new Date(date.getFullYear(), date.getMonth(), date.getDate());
      }
    }

    // Try parsing as ISO string
    if (dateString.includes('T') || dateString.includes('Z')) {
      const isoDate = parseISO(dateString);
      if (isValid(isoDate)) {
        // Normalize to start of day in local time
        return new Date(isoDate.getFullYear(), isoDate.getMonth(), isoDate.getDate());
      }
    }

    // Fallback to standard Date parsing
    const date = new Date(dateString);
    if (isValid(date)) {
      // Normalize to start of day in local time
      return new Date(date.getFullYear(), date.getMonth(), date.getDate());
    }

    return null;
  } catch (error) {
    console.warn('Failed to parse date:', dateString, error);
    return null;
  }
}

/**
 * Calendar Page Component
 */
export default function CalendarPage() {
  const { todos, updateTodo, refresh } = useTodos({}, 1, 100); // Get todos (max 100 per page)
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedCategory, setSelectedCategory] = useState<TodoCategory | 'all'>('all');
  const [draggedTodo, setDraggedTodo] = useState<Todo | null>(null);

  /**
   * Debug: Log todos and their due dates
   */
  useEffect(() => {
    console.log('Calendar - All todos:', todos);
    console.log('Calendar - Todos with due dates:', todos.filter(t => t.dueDate));
    todos.forEach(todo => {
      if (todo.dueDate) {
        const parsed = parseDateString(todo.dueDate);
        console.log(`Todo "${todo.title}": dueDate="${todo.dueDate}", parsed=`, parsed);
      }
    });
  }, [todos]);

  /**
   * Filter todos to only include those with due dates
   * and optionally filter by category
   */
  const todosWithDueDates = useMemo(() => {
    return todos.filter((todo) => {
      if (!todo.dueDate) return false;
      const parsedDate = parseDateString(todo.dueDate);
      if (!parsedDate) return false; // Skip invalid dates
      if (selectedCategory !== 'all' && todo.category !== selectedCategory) return false;
      return true;
    });
  }, [todos, selectedCategory]);

  /**
   * Get todos for a specific date
   */
  const getTodosForDate = (date: Date): Todo[] => {
    return todosWithDueDates.filter((todo) => {
      if (!todo.dueDate) return false;
      const todoDate = parseDateString(todo.dueDate);
      if (!todoDate) return false;
      return isSameDay(todoDate, date);
    });
  };

  /**
   * Handle drag start
   */
  const handleDragStart = (todo: Todo) => {
    setDraggedTodo(todo);
  };

  /**
   * Handle drag over
   */
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  /**
   * Handle drop
   */
  const handleDrop = async (e: React.DragEvent, targetDate: Date) => {
    e.preventDefault();
    if (!draggedTodo) return;

    const newDueDate = format(targetDate, 'yyyy-MM-dd');

    try {
      await updateTodo({
        id: draggedTodo.id,
        dueDate: newDueDate,
      });
      await refresh();
      setDraggedTodo(null);
    } catch (error) {
      console.error('Failed to update todo due date:', error);
      alert('Failed to update due date. Please try again.');
      setDraggedTodo(null);
    }
  };

  /**
   * Navigate to previous month
   */
  const goToPreviousMonth = () => {
    setCurrentDate(subMonths(currentDate, 1));
  };

  /**
   * Navigate to next month
   */
  const goToNextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1));
  };

  /**
   * Navigate to today
   */
  const goToToday = () => {
    setCurrentDate(new Date());
  };

  /**
   * Get calendar days for current month
   */
  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const calendarStart = startOfWeek(monthStart);
    const calendarEnd = endOfWeek(monthEnd);

    return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  }, [currentDate]);

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Calendar View</h1>
          <p className="text-gray-600 dark:text-gray-400">
            View and manage your todos by due date. Drag tasks to change their due dates.
          </p>
        </div>

        {/* Filters and Navigation */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow dark:shadow-lg p-4 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Filter by Category
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as TodoCategory | 'all')}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Categories</option>
                  <option value="Work">Work</option>
                  <option value="Personal">Personal</option>
                  <option value="Urgent">Urgent</option>
                  <option value="Shopping">Shopping</option>
                  <option value="Health">Health</option>
                </select>
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400 flex items-center">
                Showing {todosWithDueDates.length} todo{todosWithDueDates.length !== 1 ? 's' : ''} with due dates
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={goToPreviousMonth}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600"
              >
                ← Prev
              </button>
              <button
                onClick={goToToday}
                className="px-4 py-2 bg-blue-600 dark:bg-blue-700 text-white rounded-md hover:bg-blue-700 dark:hover:bg-blue-600"
              >
                Today
              </button>
              <button
                onClick={goToNextMonth}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600"
              >
                Next →
              </button>
            </div>
          </div>
        </div>

        {/* Category Legend */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow dark:shadow-lg p-4 mb-6">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Category Colors</h3>
          <div className="flex flex-wrap gap-4">
            {Object.entries(categoryColors).map(([category, color]) => (
              <div key={category} className="flex items-center gap-2">
                <div
                  className="w-4 h-4 rounded"
                  style={{ backgroundColor: color }}
                />
                <span className="text-sm text-gray-600 dark:text-gray-400">{category}</span>
              </div>
            ))}
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-green-500" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Completed</span>
            </div>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow dark:shadow-lg p-6">
          {/* Month Header */}
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {format(currentDate, 'MMMM yyyy')}
            </h2>
          </div>

          {/* Week Day Headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekDays.map((day) => (
              <div
                key={day}
                className="text-center text-sm font-semibold text-gray-700 dark:text-gray-300 py-2"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, index) => {
              const dayTodos = getTodosForDate(day);
              const isCurrentMonth = isSameMonth(day, currentDate);
              const isTodayDate = isToday(day);

              return (
                <div
                  key={index}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, day)}
                  className={`
                    min-h-[100px] border border-gray-200 dark:border-gray-700 rounded p-2
                    ${isCurrentMonth ? 'bg-white dark:bg-gray-800' : 'bg-gray-50 dark:bg-gray-900/50'}
                    ${isTodayDate ? 'ring-2 ring-blue-500 dark:ring-blue-400' : ''}
                    ${draggedTodo ? 'hover:bg-blue-50 dark:hover:bg-blue-900/20' : ''}
                    transition-colors
                  `}
                >
                  {/* Day Number */}
                  <div
                    className={`
                      text-sm font-medium mb-1
                      ${isCurrentMonth
                        ? 'text-gray-900 dark:text-gray-100'
                        : 'text-gray-400 dark:text-gray-600'
                      }
                      ${isTodayDate ? 'text-blue-600 dark:text-blue-400 font-bold' : ''}
                    `}
                  >
                    {format(day, 'd')}
                  </div>

                  {/* Todos for this day */}
                  <div className="space-y-1">
                    {dayTodos.map((todo) => {
                      const isCompleted = todo.status === 'completed';
                      const color = isCompleted
                        ? '#10B981'
                        : categoryColors[todo.category] || '#6B7280';

                      return (
                        <div
                          key={todo.id}
                          draggable
                          onDragStart={() => handleDragStart(todo)}
                          className={`
                            text-xs px-2 py-1 rounded cursor-move
                            ${isCompleted ? 'line-through opacity-75' : ''}
                            text-white font-medium truncate
                            hover:opacity-80 transition-opacity
                          `}
                          style={{ backgroundColor: color }}
                          title={todo.description || todo.title}
                        >
                          {isCompleted && '✓ '}
                          {todo.title}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-6 bg-blue-50 dark:bg-blue-900/30 rounded-lg p-4 border border-blue-200 dark:border-blue-700">
          <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-200 mb-2">
            How to use:
          </h3>
          <ul className="text-sm text-blue-800 dark:text-blue-300 list-disc list-inside space-y-1">
            <li>Drag and drop tasks to different dates to change their due dates</li>
            <li>Tasks without due dates are not shown in the calendar</li>
            <li>Completed tasks are shown in green with a checkmark</li>
            <li>Use the category filter to focus on specific task types</li>
            <li>Today's date is highlighted with a blue border</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
