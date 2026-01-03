/**
 * Import/Export Utilities
 * 
 * This file handles importing todos from CSV/Excel files and exporting
 * todos to Excel format.
 * 
 * Supported formats:
 * - CSV (Comma-Separated Values)
 * - Excel (.xlsx, .xls)
 * 
 * Best Practices:
 * - Validate imported data before processing
 * - Handle errors gracefully
 * - Provide clear error messages
 * - Support bulk operations
 */

import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import type { Todo, CreateTodoDTO, TodoCategory, TodoStatus } from '../types/todo';
import { todoStorage } from './db';
import { TodoModel } from '../models/todo.model';

/**
 * Expected CSV/Excel column headers
 */
const EXPECTED_HEADERS = {
  title: ['title', 'task', 'todo', 'name'],
  description: ['description', 'desc', 'details', 'notes'],
  category: ['category', 'cat', 'type'],
  dueDate: ['due date', 'duedate', 'due', 'deadline'],
  status: ['status', 'state', 'completed'],
  priority: ['priority', 'prio', 'importance'],
};

/**
 * Normalizes header names to standard format
 */
function normalizeHeader(header: string): string | null {
  const lowerHeader = header.toLowerCase().trim();
  
  for (const [key, variations] of Object.entries(EXPECTED_HEADERS)) {
    if (variations.includes(lowerHeader)) {
      return key;
    }
  }
  
  return null;
}

/**
 * Validates and converts a category string to TodoCategory
 */
function validateCategory(category: string): TodoCategory {
  const validCategories: TodoCategory[] = ['Work', 'Personal', 'Urgent', 'Shopping', 'Health'];
  const normalized = category.trim();
  
  if (validCategories.includes(normalized as TodoCategory)) {
    return normalized as TodoCategory;
  }
  
  // Default to 'Personal' if invalid
  return 'Personal';
}

/**
 * Validates and converts a status string to TodoStatus
 */
function validateStatus(status: string): TodoStatus {
  const normalized = status.toLowerCase().trim();
  if (normalized === 'completed' || normalized === 'done' || normalized === '1' || normalized === 'true') {
    return 'completed';
  }
  return 'pending';
}

/**
 * Parses a date string to ISO format
 * Supports various date formats
 */
function parseDate(dateString: string | null | undefined): string | null {
  if (!dateString || dateString.trim() === '') {
    return null;
  }
  
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return null;
    }
    return date.toISOString();
  } catch {
    return null;
  }
}

/**
 * Converts a CSV/Excel row to CreateTodoDTO
 */
function rowToTodoDTO(row: Record<string, any>): CreateTodoDTO | null {
  const title = row.title?.trim();
  
  if (!title || title === '') {
    return null; // Skip rows without title
  }
  
  return {
    title,
    description: row.description?.trim() || undefined,
    category: validateCategory(row.category || 'Personal'),
    dueDate: parseDate(row.dueDate),
    status: validateStatus(row.status || 'pending'),
    priority: row.priority ? parseInt(row.priority, 10) : undefined,
  };
}

/**
 * Imports todos from a CSV file
 * 
 * @param file - CSV file to import
 * @param mergeMode - If true, merge with existing todos. If false, replace all.
 * @returns Promise resolving to number of imported todos
 */
export async function importFromCSV(
  file: File,
  mergeMode: boolean = false
): Promise<{ success: number; errors: string[] }> {
  return new Promise((resolve, reject) => {
    const errors: string[] = [];
    let successCount = 0;
    
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => normalizeHeader(header) || header,
      complete: async (results) => {
        try {
          const rows = results.data as Record<string, any>[];
          
          // Clear existing todos if not in merge mode
          if (!mergeMode) {
            await todoStorage.clear();
          }
          
          // Process each row
          for (let i = 0; i < rows.length; i++) {
            const row = rows[i];
            try {
              const todoDTO = rowToTodoDTO(row);
              
              if (!todoDTO) {
                errors.push(`Row ${i + 2}: Skipped - missing title`);
                continue;
              }
              
              // Create todo using TodoModel
              const todo = TodoModel.create(todoDTO);
              await todoStorage.create(todo);
              successCount++;
            } catch (error) {
              errors.push(`Row ${i + 2}: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
          }
          
          resolve({ success: successCount, errors });
        } catch (error) {
          reject(new Error(`Failed to import CSV: ${error instanceof Error ? error.message : 'Unknown error'}`));
        }
      },
      error: (error) => {
        reject(new Error(`CSV parsing error: ${error.message}`));
      },
    });
  });
}

/**
 * Imports todos from an Excel file
 * 
 * @param file - Excel file to import (.xlsx or .xls)
 * @param mergeMode - If true, merge with existing todos. If false, replace all.
 * @returns Promise resolving to number of imported todos
 */
export async function importFromExcel(
  file: File,
  mergeMode: boolean = false
): Promise<{ success: number; errors: string[] }> {
  return new Promise((resolve, reject) => {
    try {
      const reader = new FileReader();
      
      reader.onload = async (e) => {
        try {
          const data = e.target?.result;
          if (!data) {
            reject(new Error('Failed to read file'));
            return;
          }
          
          // Parse Excel file
          const workbook = XLSX.read(data, { type: 'binary' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          
          // Convert to JSON with header row
          const rows = XLSX.utils.sheet_to_json(worksheet, {
            header: 1,
            defval: '',
          }) as any[][];
          
          if (rows.length === 0) {
            resolve({ success: 0, errors: ['Excel file is empty'] });
            return;
          }
          
          // First row is headers
          const headers = rows[0].map((h: any) => normalizeHeader(String(h)) || String(h));
          const errors: string[] = [];
          let successCount = 0;
          
          // Get existing todos if merge mode
          if (!mergeMode) {
            await todoStorage.clear();
          }
          
          // Process data rows
          for (let i = 1; i < rows.length; i++) {
            const row = rows[i];
            try {
              // Convert array row to object
              const rowObj: Record<string, any> = {};
              headers.forEach((header, index) => {
                if (header) {
                  rowObj[header] = row[index] || '';
                }
              });
              
              const todoDTO = rowToTodoDTO(rowObj);
              
              if (!todoDTO) {
                errors.push(`Row ${i + 1}: Skipped - missing title`);
                continue;
              }
              
              // Create todo using TodoModel
              const todo = TodoModel.create(todoDTO);
              await todoStorage.create(todo);
              successCount++;
            } catch (error) {
              errors.push(`Row ${i + 1}: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
          }
          
          resolve({ success: successCount, errors });
        } catch (error) {
          reject(new Error(`Failed to import Excel: ${error instanceof Error ? error.message : 'Unknown error'}`));
        }
      };
      
      reader.onerror = () => {
        reject(new Error('Failed to read Excel file'));
      };
      
      reader.readAsBinaryString(file);
    } catch (error) {
      reject(new Error(`Excel import error: ${error instanceof Error ? error.message : 'Unknown error'}`));
    }
  });
}

/**
 * Exports todos to Excel format
 * 
 * @param todos - Array of todos to export
 * @returns Promise resolving to Blob containing Excel file
 */
export async function exportToExcel(todos: Todo[]): Promise<Blob> {
  // Prepare data for Excel
  const excelData = todos.map((todo) => ({
    Title: todo.title,
    Description: todo.description || '',
    Category: todo.category,
    'Due Date': todo.dueDate ? new Date(todo.dueDate).toLocaleDateString() : 'No Due Date',
    Status: todo.status === 'completed' ? 'Completed' : 'Pending',
    Priority: todo.priority || '',
    'Created At': new Date(todo.createdAt).toLocaleDateString(),
    'Updated At': new Date(todo.updatedAt).toLocaleDateString(),
  }));
  
  // Create workbook and worksheet
  const worksheet = XLSX.utils.json_to_sheet(excelData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Todos');
  
  // Generate Excel file buffer
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  
  // Return as Blob
  return new Blob([excelBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}

/**
 * Exports todos to CSV format
 * 
 * @param todos - Array of todos to export
 * @returns CSV string
 */
export function exportToCSV(todos: Todo[]): string {
  // Prepare data for CSV
  const csvData = todos.map((todo) => ({
    Title: todo.title,
    Description: todo.description || '',
    Category: todo.category,
    'Due Date': todo.dueDate ? new Date(todo.dueDate).toLocaleDateString() : 'No Due Date',
    Status: todo.status === 'completed' ? 'Completed' : 'Pending',
    Priority: todo.priority || '',
    'Created At': new Date(todo.createdAt).toLocaleDateString(),
    'Updated At': new Date(todo.updatedAt).toLocaleDateString(),
  }));
  
  return Papa.unparse(csvData);
}

/**
 * Downloads a file to the user's computer
 * 
 * @param blob - File blob to download
 * @param filename - Name of the file
 */
export function downloadFile(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

