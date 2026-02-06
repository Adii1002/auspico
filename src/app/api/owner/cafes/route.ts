import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/db/prisma';
import { getUserCafes, verifyCafeOwnership } from '@/lib/db/multi-tenant';
import { CreateCafeSchema, UpdateCafeSchema } from '@/lib/validations';

/**
 * GET /api/owner/cafes
 * List all cafes owned by the authenticated user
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

    const cafes = await getUserCafes(userId);

    return NextResponse.json({
      success: true,
      data: cafes,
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
 * POST /api/owner/cafes
 * Create a new cafe
 */
export async function POST(request: NextRequest) {
  try {
    console.log('POST /api/owner/cafes - Start');
    
    const session = await auth();
    console.log('Auth session:', session);
    const userId = session?.userId;

    if (!userId) {
      console.log('No userId found');
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    console.log('Parsing request body...');
    const body = await request.json();
    console.log('Request body:', body);

    // Validate input
    console.log('Validating data...');
    const validatedData = CreateCafeSchema.parse(body);
    console.log('Validated data:', validatedData);

    // Check if slug already exists
    console.log('Checking for existing slug...');
    const existingCafe = await prisma.cafe.findUnique({
      where: { slug: validatedData.slug },
    });

    if (existingCafe) {
      console.log('Cafe slug already exists:', validatedData.slug);
      return NextResponse.json(
        { error: 'Cafe slug already exists' },
        { status: 409 }
      );
    }

    // Ensure user exists in database (create if not)
    console.log('Checking/creating user...');
    await prisma.user.upsert({
      where: { id: userId },
      update: {},
      create: {
        id: userId,
        clerkId: userId,
        email: validatedData.email || `${userId}@cafe.local`,
        role: 'CAFE_OWNER',
      },
    });

    // Create cafe
    console.log('Creating cafe...');
    const cafe = await prisma.cafe.create({
      data: {
        ...validatedData,
        ownerId: userId,
      },
    });
    console.log('Cafe created:', cafe.id);

    return NextResponse.json(
      {
        success: true,
        data: cafe,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error creating cafe:', error);
    console.error('Error stack:', error.stack);

    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { 
        error: error.message || 'Failed to create cafe',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined 
      },
      { status: 500 }
    );
  }
}
