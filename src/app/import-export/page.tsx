/**
 * Import/Export Page - /import-export
 * 
 * This page provides functionality to import todos from CSV/Excel files
 * and export todos to Excel/CSV format.
 * 
 * Features:
 * - Import from CSV or Excel files
 * - Export to Excel or CSV format
 * - Merge or replace mode for imports
 * - View current todo count
 */

'use client';

import React, { useState, useEffect } from 'react';
import { useTodos } from '../../hooks/useTodos';
import ImportExport from '../../components/ImportExport';

/**
 * Import/Export Page Component
 */
export default function ImportExportPage() {
  const [todoCount, setTodoCount] = useState(0);
  const { todos, refresh } = useTodos({}, 1, 100); // Get todos for count (max 100 per page)

  /**
   * Update todo count when todos change
   */
  useEffect(() => {
    setTodoCount(todos.length);
  }, [todos]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Import & Export Todos
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Import todos from CSV/Excel files or export your current todos
          </p>
          {todoCount > 0 && (
            <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
              You currently have {todoCount} todo{todoCount !== 1 ? 's' : ''} in your list
            </p>
          )}
        </div>

        {/* Import/Export Component */}
        <ImportExport todos={todos} onImportSuccess={refresh} />
      </div>
    </div>
  );
}

