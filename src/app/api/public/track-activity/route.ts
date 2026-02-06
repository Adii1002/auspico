import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';

/**
 * POST /api/public/track-activity
 * Track anonymous customer activities (NO PII collected)
 * Used by cafe menu frontend to gather analytics
 */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { cafeSlug, anonymousId, activityType, itemId, itemName } = body;

    if (!cafeSlug || !anonymousId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get cafe by slug
    const cafe = await prisma.cafe.findUnique({
      where: { slug: cafeSlug },
    });

    if (!cafe) {
      return NextResponse.json(
        { error: 'Cafe not found' },
        { status: 404 }
      );
    }

    // Get or create anonymous customer
    let customer = await prisma.customer.findFirst({
      where: {
        cafeId: cafe.id,
        anonymousId,
      },
    });

    if (!customer) {
      customer = await prisma.customer.create({
        data: {
          cafeId: cafe.id,
          anonymousId,
        },
      });
    } else {
      // Update last visit
      await prisma.customer.update({
        where: { id: customer.id },
        data: {
          totalVisits: { increment: 1 },
        },
      });
    }

    // Log activity
    await prisma.customerActivity.create({
      data: {
        cafeId: cafe.id,
        customerId: customer.id,
        activityType: (activityType as string) || 'VIEW',
        itemId,
        itemName,
      },
    });

    return NextResponse.json({
      success: true,
      customerId: customer.id,
    });
  } catch (error) {
    console.error('Error tracking activity:', error);
    return NextResponse.json(
      { error: 'Failed to track activity' },
      { status: 500 }
    );
  }
}
