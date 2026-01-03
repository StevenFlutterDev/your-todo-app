/**
 * Navigation Component
 * 
 * Header navigation component for the application.
 * Provides links to different pages.
 */

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

/**
 * Navigation Component
 */
export default function Navigation() {
  const pathname = usePathname();

  /**
   * Checks if a path is active
   */
  const isActive = (path: string) => {
    return pathname === path;
  };

  return (
    <nav className="bg-gray-50 dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link
              href="/"
              className="text-xl font-bold text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              Todo App
            </Link>
          </div>
          <div className="flex items-center space-x-1">
            <Link
              href="/todos"
              className={`
                px-4 py-2 rounded-md text-sm font-medium transition-colors
                ${
                  isActive('/todos')
                    ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                    : 'text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800'
                }
              `}
            >
              My Todos
            </Link>
            <Link
              href="/calendar"
              className={`
                px-4 py-2 rounded-md text-sm font-medium transition-colors
                ${
                  isActive('/calendar')
                    ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                    : 'text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800'
                }
              `}
            >
              Calendar
            </Link>
            <Link
              href="/import-export"
              className={`
                px-4 py-2 rounded-md text-sm font-medium transition-colors
                ${
                  isActive('/import-export')
                    ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                    : 'text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800'
                }
              `}
            >
              Import/Export
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

