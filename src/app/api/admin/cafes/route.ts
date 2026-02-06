import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/db/prisma';
import { isAdmin } from '@/lib/auth/auth-utils';

/**
 * GET /api/admin/cafes
 * Admin-only: List all cafes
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

    const cafes = await prisma.cafe.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        email: true,
        subscriptionPlan: true,
        isActive: true,
        owner: {
          select: { name: true, email: true },
        },
        _count: {
          select: { menuItems: true, customers: true },
        },
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({
      success: true,
      data: cafes,
      total: cafes.length,
    });
  } catch (error) {
    console.error('Error fetching cafes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cafes' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/admin/cafes/[cafeId]/status
 * Admin-only: Update cafe status
 * Can activate/deactivate cafes
 */
export async function PATCH(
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

    // Check admin role
    const isAdminUser = await isAdmin(userId);

    if (!isAdminUser) {
      return NextResponse.json(
        { error: 'Forbidden - Admin only' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { isActive, subscriptionPlan } = body;

    const updatedCafe = await prisma.cafe.update({
      where: { id: cafeId },
      data: {
        ...(isActive !== undefined && { isActive }),
        ...(subscriptionPlan && { subscriptionPlan }),
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedCafe,
    });
  } catch (error) {
    console.error('Error updating cafe:', error);
    return NextResponse.json(
      { error: 'Failed to update cafe' },
      { status: 500 }
    );
  }
}
