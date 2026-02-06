import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { verifyCafeOwnerAccess } from '@/lib/auth/auth-utils';
import { getCafeCustomerAnalytics } from '@/lib/db/multi-tenant';

/**
 * GET /api/owner/cafes/[cafeId]/analytics
 * Get customer analytics for a cafe
 * SECURITY: Only cafe owner can access
 * Admin CANNOT access customer data
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { cafeId: string } }
) {
  try {
    const session = await auth();
    const userId = session?.userId;
    const cafeId = params.cafeId;

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Verify cafe ownership - STRICT check
    const hasAccess = await verifyCafeOwnerAccess(cafeId);

    if (!hasAccess) {
      return NextResponse.json(
        { error: 'Forbidden - Admin cannot access customer data' },
        { status: 403 }
      );
    }

    // Get query parameters
    const searchParams = request.nextUrl.searchParams;
    const days = parseInt(searchParams.get('days') || '30');

    const analytics = await getCafeCustomerAnalytics(cafeId, days);

    return NextResponse.json({
      success: true,
      data: analytics,
      period: `Last ${days} days`,
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
