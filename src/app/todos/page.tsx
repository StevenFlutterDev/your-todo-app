/**
 * Todos Page - /todos
 * 
 * This is a Next.js page component that displays the todo list.
 * In Next.js App Router, page.tsx files define routes.
 * 
 * Best Practices:
 * - Keep page components focused on layout and composition
 * - Delegate business logic to hooks and services
 * - Handle loading and error states
 * - Use server components when possible, client components when needed
 */

'use client'; // This page needs interactivity, so it's a client component

import React, { useState } from 'react';
import { useTodos } from '../../hooks/useTodos';
import TodoList from '../../components/TodoList';
import TodoForm from '../../components/TodoForm';
import type { TodoFilters, CreateTodoDTO } from '../../types/todo';

/**
 * Todos Page Component
 * 
 * Main page for viewing and managing todos.
 * Features:
 * - Todo list with pagination
 * - Add new todo form
 * - Filtering and sorting
 * - Edit/Delete functionality
 */
export default function TodosPage() {
  const [filters, setFilters] = useState<TodoFilters>({
    status: 'all',
    category: 'all',
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTodoId, setEditingTodoId] = useState<string | null>(null);

  const {
    todos,
    loading,
    error,
    pagination,
    createTodo,
    updateTodo,
    deleteTodo,
    toggleTodo,
    setFilters: updateFilters,
    setPagination,
    refresh,
  } = useTodos(filters, page, pageSize);

  /**
   * Handles filter changes
   */
  const handleFilterChange = (newFilters: Partial<TodoFilters>) => {
    const updatedFilters = { ...filters, ...newFilters };
    setFilters(updatedFilters);
    updateFilters(updatedFilters);
    setPage(1); // Reset to first page
  };

  /**
   * Handles page changes
   */
  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    setPagination(newPage, pageSize);
  };

  /**
   * Handles page size changes
   */
  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setPagination(1, newPageSize); // Reset to first page
  };

  /**
   * Handles todo creation
   */
  const handleCreateTodo = async (data: CreateTodoDTO) => {
    await createTodo(data);
    setShowAddForm(false);
  };

  /**
   * Handles todo edit
   */
  const handleEditTodo = (id: string) => {
    setEditingTodoId(id);
  };

  /**
   * Handles todo update
   */
  const handleUpdateTodo = async (data: CreateTodoDTO) => {
    if (!editingTodoId) return;
    await updateTodo({ ...data, id: editingTodoId });
    setEditingTodoId(null);
  };

  /**
   * Handles todo deletion
   */
  const handleDeleteTodo = async (id: string) => {
    if (confirm('Are you sure you want to delete this todo?')) {
      await deleteTodo(id);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">My Todos</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage your tasks efficiently</p>
        </div>

        {/* Filters Section */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow dark:shadow-lg p-4 mb-6">
          <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Filters</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Status
              </label>
              <select
                value={filters.status || 'all'}
                onChange={(e) => handleFilterChange({ status: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Category
              </label>
              <select
                value={filters.category || 'all'}
                onChange={(e) => handleFilterChange({ category: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Categories</option>
                <option value="Work">Work</option>
                <option value="Personal">Personal</option>
                <option value="Urgent">Urgent</option>
                <option value="Shopping">Shopping</option>
                <option value="Health">Health</option>
              </select>
            </div>

            {/* Sort By */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Sort By
              </label>
              <select
                value={filters.sortBy || 'createdAt'}
                onChange={(e) => handleFilterChange({ sortBy: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="createdAt">Created Date</option>
                <option value="dueDate">Due Date</option>
                <option value="title">Title</option>
                <option value="category">Category</option>
              </select>
            </div>

            {/* Sort Order */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Sort Order
              </label>
              <select
                value={filters.sortOrder || 'desc'}
                onChange={(e) => handleFilterChange({ sortOrder: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>
          </div>

          {/* Search */}
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Search
            </label>
            <input
              type="text"
              value={filters.search || ''}
              onChange={(e) => handleFilterChange({ search: e.target.value })}
              placeholder="Search todos..."
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Add Todo Button */}
        {!showAddForm && !editingTodoId && (
          <div className="mb-6">
            <button
              onClick={() => setShowAddForm(true)}
              className="
                px-4 py-2 bg-blue-600 dark:bg-blue-700 text-white rounded-md
                hover:bg-blue-700 dark:hover:bg-blue-600 
                focus:outline-none focus:ring-2 focus:ring-blue-500
                font-medium transition-colors
              "
            >
              + Add New Todo
            </button>
          </div>
        )}

        {/* Add Todo Form */}
        {showAddForm && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow dark:shadow-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Add New Todo</h2>
            <TodoForm
              onSubmit={handleCreateTodo}
              onCancel={() => setShowAddForm(false)}
              submitLabel="Create Todo"
            />
          </div>
        )}

        {/* Edit Todo Form */}
        {editingTodoId && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow dark:shadow-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Edit Todo</h2>
            <TodoForm
              todo={todos.find(t => t.id === editingTodoId)}
              onSubmit={handleUpdateTodo}
              onCancel={() => setEditingTodoId(null)}
              submitLabel="Update Todo"
            />
          </div>
        )}

        {/* Todo List */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow dark:shadow-lg p-6">
          <TodoList
            todos={todos}
            loading={loading}
            error={error}
            onToggle={toggleTodo}
            onEdit={handleEditTodo}
            onDelete={handleDeleteTodo}
            pagination={pagination}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
          />
        </div>
      </div>
    </div>
  );
}

