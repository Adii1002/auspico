import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/db/prisma';
import { verifyCafeOwnerAccess } from '@/lib/auth/auth-utils';
import { CreateMenuItemSchema, UpdateMenuItemSchema } from '@/lib/validations';

/**
 * GET /api/owner/cafes/[cafeId]/menu
 * List all menu items for a cafe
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

    const items = await prisma.menuItem.findMany({
      where: { cafeId },
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({
      success: true,
      data: items,
    });
  } catch (error) {
    console.error('Error fetching menu:', error);
    return NextResponse.json(
      { error: 'Failed to fetch menu' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/owner/cafes/[cafeId]/menu
 * Create a new menu item
 */
export async function POST(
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
    const validatedData = CreateMenuItemSchema.parse(body);

    // Verify category belongs to cafe
    const category = await prisma.menuCategory.findUnique({
      where: { id: validatedData.categoryId },
    });

    if (!category || category.cafeId !== cafeId) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    const item = await prisma.menuItem.create({
      data: {
        ...validatedData,
        cafeId,
      },
      include: { category: true },
    });

    return NextResponse.json(
      {
        success: true,
        data: item,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error creating menu item:', error);

    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to create menu item' },
      { status: 500 }
    );
  }
}
