import { NextResponse } from 'next/server';
import logger from '@/lib/logger';

/**
 * Standardized Error Handler for API routes.
 * Use this in try-catch blocks to ensure consistent logging and response format.
 */
export function handleApiError(error: unknown, route: string) {
  const errorMessage = error instanceof Error ? error.message : 'Unknown Server Error';
  const errorStack = error instanceof Error ? error.stack : undefined;

  logger.error(`API Error in ${route}: ${errorMessage}`, {
    stack: errorStack,
    path: route,
  });

  return NextResponse.json(
    {
      error: 'Internal Server Error',
      message: process.env.NODE_ENV === 'development' ? errorMessage : 'An unexpected error occurred.',
    },
    { status: 500 }
  );
}

/**
 * Standardized Success Response for API routes.
 */
export function successResponse(data: unknown, status: number = 200) {
  return NextResponse.json(data, { status });
}
