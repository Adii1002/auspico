import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/db/prisma';
import { verifyCafeOwnerAccess } from '@/lib/auth/auth-utils';
import { UpdateCafeSchema } from '@/lib/validations';

/**
 * GET /api/owner/cafes/[cafeId]
 * Get cafe details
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

    // Verify ownership
    const hasAccess = await verifyCafeOwnerAccess(cafeId);

    if (!hasAccess) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    const cafe = await prisma.cafe.findUnique({
      where: { id: cafeId },
      include: {
        menuCategories: {
          include: {
            items: true,
          },
        },
        _count: {
          select: { customers: true, activities: true },
        },
      },
    });

    if (!cafe) {
      return NextResponse.json(
        { error: 'Cafe not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: cafe,
    });
  } catch (error) {
    console.error('Error fetching cafe:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cafe' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/owner/cafes/[cafeId]
 * Update cafe details
 */
export async function PUT(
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

    // Verify ownership
    const hasAccess = await verifyCafeOwnerAccess(cafeId);

    if (!hasAccess) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    const body = await request.json();

    // Validate input
    const validatedData = UpdateCafeSchema.parse(body);

    const updatedCafe = await prisma.cafe.update({
      where: { id: cafeId },
      data: validatedData,
    });

    return NextResponse.json({
      success: true,
      data: updatedCafe,
    });
  } catch (error: any) {
    console.error('Error updating cafe:', error);

    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to update cafe' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/owner/cafes/[cafeId]
 * Delete cafe (owner only)
 */
export async function DELETE(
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

    // Verify ownership
    const hasAccess = await verifyCafeOwnerAccess(cafeId);

    if (!hasAccess) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    await prisma.cafe.delete({
      where: { id: cafeId },
    });

    return NextResponse.json({
      success: true,
      message: 'Cafe deleted',
    });
  } catch (error) {
    console.error('Error deleting cafe:', error);
    return NextResponse.json(
      { error: 'Failed to delete cafe' },
      { status: 500 }
    );
  }
}
