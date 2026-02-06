import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/db/prisma';
import { isAdmin } from '@/lib/auth/auth-utils';

/**
 * GET /api/admin/feature-flags
 * Admin-only: Manage feature flags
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

    const isAdminUser = await isAdmin(userId);

    if (!isAdminUser) {
      return NextResponse.json(
        { error: 'Forbidden - Admin only' },
        { status: 403 }
      );
    }

    const flags = await prisma.featureFlag.findMany();

    return NextResponse.json({
      success: true,
      data: flags,
    });
  } catch (error) {
    console.error('Error fetching feature flags:', error);
    return NextResponse.json(
      { error: 'Failed to fetch feature flags' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/feature-flags
 * Admin-only: Create/Update feature flag
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    const userId = session?.userId;

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const isAdminUser = await isAdmin(userId);

    if (!isAdminUser) {
      return NextResponse.json(
        { error: 'Forbidden - Admin only' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { cafeId, featureName, isEnabled } = body;

    if (!cafeId || !featureName) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const flag = await prisma.featureFlag.upsert({
      where: {
        cafeId_featureName: {
          cafeId,
          featureName,
        },
      },
      create: {
        cafeId,
        featureName,
        isEnabled,
      },
      update: {
        isEnabled,
      },
    });

    return NextResponse.json({
      success: true,
      data: flag,
    });
  } catch (error) {
    console.error('Error managing feature flag:', error);
    return NextResponse.json(
      { error: 'Failed to manage feature flag' },
      { status: 500 }
    );
  }
}
