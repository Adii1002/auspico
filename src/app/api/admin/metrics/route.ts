import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/db/prisma';
import { isAdmin } from '@/lib/auth/auth-utils';
import { getAdminSystemMetrics } from '@/lib/db/multi-tenant';

/**
 * GET /api/admin/metrics
 * Admin-only: System usage metrics only
 * Admin CANNOT see cafe revenue, billing, or customer data
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    const userId = session?.userId;

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check admin role
    const isAdminUser = await isAdmin(userId);

    if (!isAdminUser) {
      return NextResponse.json(
        { error: 'Forbidden - Admin only' },
        { status: 403 }
      );
    }

    // Get system metrics (NOT cafe financial data)
    const metrics = await getAdminSystemMetrics();

    // Additional system info (no revenue/billing)
    const [
      aiRequestsThisMonth,
      activeSubscriptions,
      featureFlagsCount,
    ] = await Promise.all([
      prisma.aiRequest.count({
        where: {
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
      }),
      prisma.cafe.count({
        where: { isActive: true },
      }),
      prisma.featureFlag.count(),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        ...metrics,
        aiRequestsThisMonth,
        activeSubscriptions,
        featureFlagsCount,
      },
    });
  } catch (error) {
    console.error('Error fetching metrics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch metrics' },
      { status: 500 }
    );
  }
}
