/**
 * Import/Export Component
 * 
 * Provides UI for importing todos from CSV/Excel files and exporting
 * todos to Excel format.
 * 
 * Features:
 * - File upload for CSV and Excel files
 * - Merge or replace mode for imports
 * - Export to Excel
 * - Error handling and user feedback
 */

'use client';

import React, { useState, useRef } from 'react';
import { importFromCSV, importFromExcel, exportToExcel, exportToCSV, downloadFile } from '../lib/importExport';
import type { Todo } from '../types/todo';

interface ImportExportProps {
  /** Current todos - used for export */
  todos: Todo[];
  /** Callback when import is successful - should refresh the todo list */
  onImportSuccess: () => void;
}

/**
 * Import/Export Component
 */
export default function ImportExport({ todos, onImportSuccess }: ImportExportProps) {
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  /**
   * Handles file selection and import
   */
  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setMessage(null);

    try {
      const fileName = file.name.toLowerCase();
      const isCSV = fileName.endsWith('.csv');
      const isExcel = fileName.endsWith('.xlsx') || fileName.endsWith('.xls');

      if (!isCSV && !isExcel) {
        setMessage({
          type: 'error',
          text: 'Unsupported file format. Please upload a CSV or Excel file (.csv, .xlsx, .xls)',
        });
        setImporting(false);
        return;
      }

      const mergeMode = importMode === 'merge';
      const result = isCSV
        ? await importFromCSV(file, mergeMode)
        : await importFromExcel(file, mergeMode);

      if (result.errors.length > 0) {
        setMessage({
          type: 'info',
          text: `Imported ${result.success} todos. ${result.errors.length} errors occurred. Check console for details.`,
        });
        console.warn('Import errors:', result.errors);
      } else {
        setMessage({
          type: 'success',
          text: `Successfully imported ${result.success} todos!`,
        });
      }

      // Clear file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      // Refresh todo list
      onImportSuccess();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Failed to import file',
      });
    } finally {
      setImporting(false);
    }
  };

  /**
   * Handles export to Excel
   */
  const handleExportExcel = async () => {
    if (todos.length === 0) {
      setMessage({
        type: 'error',
        text: 'No todos to export',
      });
      return;
    }

    setExporting(true);
    setMessage(null);

    try {
      const blob = await exportToExcel(todos);
      const filename = `todos-export-${new Date().toISOString().split('T')[0]}.xlsx`;
      downloadFile(blob, filename);
      
      setMessage({
        type: 'success',
        text: `Exported ${todos.length} todos to Excel file!`,
      });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Failed to export file',
      });
    } finally {
      setExporting(false);
    }
  };

  /**
   * Handles export to CSV
   */
  const handleExportCSV = () => {
    if (todos.length === 0) {
      setMessage({
        type: 'error',
        text: 'No todos to export',
      });
      return;
    }

    try {
      const csvContent = exportToCSV(todos);
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const filename = `todos-export-${new Date().toISOString().split('T')[0]}.csv`;
      downloadFile(blob, filename);
      
      setMessage({
        type: 'success',
        text: `Exported ${todos.length} todos to CSV file!`,
      });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Failed to export file',
      });
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow dark:shadow-lg p-6 mb-6">
      <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Import & Export</h2>
      
      {/* Import Section */}
      <div className="mb-6">
        <h3 className="text-lg font-medium mb-3 text-gray-800 dark:text-gray-200">Import Todos</h3>
        
        {/* Import Mode Selection */}
        <div className="mb-3">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Import Mode
          </label>
          <div className="flex gap-4">
            <label className="flex items-center">
              <input
                type="radio"
                name="importMode"
                value="merge"
                checked={importMode === 'merge'}
                onChange={(e) => setImportMode(e.target.value as 'merge' | 'replace')}
                className="mr-2"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Merge with existing</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="importMode"
                value="replace"
                checked={importMode === 'replace'}
                onChange={(e) => setImportMode(e.target.value as 'merge' | 'replace')}
                className="mr-2"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Replace all</span>
            </label>
          </div>
        </div>

        {/* File Upload */}
        <div className="flex items-center gap-4">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleFileSelect}
            disabled={importing}
            className="hidden"
            id="file-upload"
          />
          <label
            htmlFor="file-upload"
            className={`
              px-4 py-2 rounded-md font-medium transition-colors cursor-pointer
              ${importing
                ? 'bg-gray-400 dark:bg-gray-600 text-gray-200 cursor-not-allowed'
                : 'bg-blue-600 dark:bg-blue-700 text-white hover:bg-blue-700 dark:hover:bg-blue-600'
              }
            `}
          >
            {importing ? 'Importing...' : 'Choose File (CSV/Excel)'}
          </label>
          <span className="text-sm text-gray-600 dark:text-gray-400">
            Supported: .csv, .xlsx, .xls
          </span>
        </div>
      </div>

      {/* Export Section */}
      <div>
        <h3 className="text-lg font-medium mb-3 text-gray-800 dark:text-gray-200">Export Todos</h3>
        <div className="flex gap-3">
          <button
            onClick={handleExportExcel}
            disabled={exporting || todos.length === 0}
            className={`
              px-4 py-2 rounded-md font-medium transition-colors
              ${exporting || todos.length === 0
                ? 'bg-gray-400 dark:bg-gray-600 text-gray-200 cursor-not-allowed'
                : 'bg-green-600 dark:bg-green-700 text-white hover:bg-green-700 dark:hover:bg-green-600'
              }
            `}
          >
            {exporting ? 'Exporting...' : 'Export to Excel'}
          </button>
          <button
            onClick={handleExportCSV}
            disabled={todos.length === 0}
            className={`
              px-4 py-2 rounded-md font-medium transition-colors
              ${todos.length === 0
                ? 'bg-gray-400 dark:bg-gray-600 text-gray-200 cursor-not-allowed'
                : 'bg-green-600 dark:bg-green-700 text-white hover:bg-green-700 dark:hover:bg-green-600'
              }
            `}
          >
            Export to CSV
          </button>
        </div>
        {todos.length > 0 && (
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            Exporting {todos.length} todo{todos.length !== 1 ? 's' : ''}
          </p>
        )}
      </div>

      {/* Message Display */}
      {message && (
        <div
          className={`
            mt-4 p-3 rounded-md
            ${message.type === 'success'
              ? 'bg-green-50 dark:bg-green-900/30 text-green-800 dark:text-green-200 border border-green-200 dark:border-green-700'
              : message.type === 'error'
              ? 'bg-red-50 dark:bg-red-900/30 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-700'
              : 'bg-blue-50 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-700'
            }
          `}
        >
          {message.text}
        </div>
      )}

      {/* Help Text */}
      <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-900/50 rounded-md">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Import File Format:</p>
        <ul className="text-xs text-gray-600 dark:text-gray-400 list-disc list-inside space-y-1">
          <li>Required columns: Title (or Task, Todo, Name)</li>
          <li>Optional columns: Description, Category, Due Date, Status, Priority</li>
          <li>Category values: Work, Personal, Urgent, Shopping, Health</li>
          <li>Status values: pending, completed, done, true, 1</li>
        </ul>
      </div>
    </div>
  );
}

