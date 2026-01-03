/**
 * Root Layout
 * 
 * This is the root layout for the Next.js App Router.
 * It wraps all pages and provides shared UI elements like navigation,
 * headers, footers, and global styles.
 * 
 * Best Practices:
 * - Include global metadata
 * - Add shared UI elements (nav, footer)
 * - Import global styles
 * - Set up fonts and themes
 */

import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import Navigation from '../components/Navigation';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Todo App - Manage Your Tasks',
  description: 'A comprehensive todo list application to manage your tasks efficiently',
  // You can customize this further based on your needs
};

/**
 * Root Layout Component
 * 
 * Wraps all pages in the application
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {/* Navigation */}
        <Navigation />

        {/* Main content */}
        <main className="min-h-screen bg-gray-50 dark:bg-gray-900">{children}</main>

        {/* Footer */}
        <footer className="bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 mt-auto">
          <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
            <p className="text-center text-sm text-gray-500 dark:text-gray-400">
              © {new Date().getFullYear()} Todo App. Built with Next.js
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}

