import { NextRequest, NextResponse } from 'next/server';
import { prisma } from './prisma';

/**
 * Middleware to verify multi-tenant access
 * Ensures cafes are properly isolated
 */
export function createMultiTenantMiddleware() {
  return async (request: NextRequest) => {
    const pathname = request.nextUrl.pathname;

    // Public routes - no middleware
    if (pathname.startsWith('/api/public') || pathname.startsWith('/cafe')) {
      return NextResponse.next();
    }

    // Parse cafe ID from request
    const cafeId = request.nextUrl.searchParams.get('cafeId');

    if (!cafeId) {
      // No cafe ID - might be admin or public endpoint
      return NextResponse.next();
    }

    // Verify cafe exists
    const cafe = await prisma.cafe.findUnique({
      where: { id: cafeId },
    });

    if (!cafe) {
      return NextResponse.json(
        { error: 'Cafe not found' },
        { status: 404 }
      );
    }

    // Add cafe to request headers for downstream use
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-cafe-id', cafeId);
    requestHeaders.set('x-cafe-slug', cafe.slug);

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  };
}

/**
 * Helper to get cafe ID from request
 */
export function getCafeIdFromRequest(request: NextRequest): string | null {
  return request.headers.get('x-cafe-id');
}

/**
 * Helper to get cafe slug from request
 */
export function getCafeSlugFromRequest(request: NextRequest): string | null {
  return request.headers.get('x-cafe-slug');
}
