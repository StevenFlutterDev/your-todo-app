/**
 * Home Page - /
 * 
 * This is the root page of the application.
 * In Next.js App Router, app/page.tsx is the home route.
 * 
 * Best Practices:
 * - Keep home page simple and welcoming
 * - Provide navigation to main features
 * - Show key information or statistics
 */

import Link from 'next/link';

/**
 * Home Page Component
 * 
 * Landing page with navigation to todos
 */
export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 p-8">
      <div className="max-w-2xl w-full text-center space-y-8">
        <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">
          Welcome to Your Todo App
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
          Stay organized and manage your tasks efficiently
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/todos"
            className="
              px-8 py-3 bg-blue-600 dark:bg-blue-700 text-white rounded-lg
              hover:bg-blue-700 dark:hover:bg-blue-600 
              focus:outline-none focus:ring-2 focus:ring-blue-500
              font-semibold text-lg transition-colors
            "
          >
            View My Todos
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow dark:shadow-lg">
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Organize</h3>
            <p className="text-gray-600 dark:text-gray-300">
              Categorize your tasks and set priorities
            </p>
          </div>
          <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow dark:shadow-lg">
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Track</h3>
            <p className="text-gray-600 dark:text-gray-300">
              Monitor due dates and completion status
            </p>
          </div>
          <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow dark:shadow-lg">
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Export</h3>
            <p className="text-gray-600 dark:text-gray-300">
              Import and export your tasks easily
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

