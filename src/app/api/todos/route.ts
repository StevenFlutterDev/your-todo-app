/**
 * API Route Handler - /api/todos
 * 
 * Next.js API Routes (App Router)
 * 
 * This file handles HTTP requests to /api/todos endpoint.
 * In Next.js App Router, API routes are defined using route.ts files.
 * 
 * Best Practices:
 * - Handle different HTTP methods (GET, POST, PUT, DELETE)
 * - Validate request data
 * - Return proper HTTP status codes
 * - Handle errors gracefully
 * - Use proper TypeScript types
 * 
 * Note: Since we're using localStorage (client-side), these API routes
 * would typically connect to a database. For now, they act as a bridge
 * to the service layer.
 */

import { NextRequest, NextResponse } from 'next/server';
import type { CreateTodoDTO, UpdateTodoDTO, TodoFilters } from '../../../types/todo';
import { todoService } from '../../../services/todo.service';

/**
 * GET /api/todos
 * 
 * Fetches todos with optional filtering and pagination
 * 
 * Query parameters:
 * - page: Page number (default: 1)
 * - pageSize: Items per page (default: 10)
 * - search: Search query
 * - status: Filter by status (pending, completed, all)
 * - category: Filter by category
 * - sortBy: Sort field (dueDate, createdAt, title, category)
 * - sortOrder: Sort order (asc, desc)
 */
export async function GET(request: NextRequest) {
  try {
    // Parse query parameters
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const pageSize = parseInt(searchParams.get('pageSize') || '10', 10);

    // Build filters
    const filters: TodoFilters = {
      search: searchParams.get('search') || undefined,
      status: (searchParams.get('status') as any) || 'all',
      category: (searchParams.get('category') as any) || 'all',
      sortBy: (searchParams.get('sortBy') as any) || 'createdAt',
      sortOrder: (searchParams.get('sortOrder') as any) || 'desc',
    };

    // Fetch todos
    const response = await todoService.getTodos(filters, page, pageSize);

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error('Error fetching todos:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch todos' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/todos
 * 
 * Creates a new todo
 * 
 * Request body: CreateTodoDTO
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const todoData: CreateTodoDTO = body;

    // Validate required fields
    if (!todoData.title) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      );
    }

    // Create todo
    const todo = await todoService.createTodo(todoData);

    return NextResponse.json(todo, { status: 201 });
  } catch (error) {
    console.error('Error creating todo:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create todo' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/todos
 * 
 * Updates an existing todo
 * 
 * Request body: UpdateTodoDTO (must include id)
 */
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const updateData: UpdateTodoDTO = body;

    if (!updateData.id) {
      return NextResponse.json(
        { error: 'Todo ID is required' },
        { status: 400 }
      );
    }

    // Update todo
    const todo = await todoService.updateTodo(updateData);

    return NextResponse.json(todo, { status: 200 });
  } catch (error) {
    console.error('Error updating todo:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update todo' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/todos
 * 
 * Deletes a todo
 * 
 * Query parameter: id - Todo ID to delete
 */
export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'Todo ID is required' },
        { status: 400 }
      );
    }

    // Delete todo
    await todoService.deleteTodo(id);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Error deleting todo:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete todo' },
      { status: 500 }
    );
  }
}

