import { NextRequest, NextResponse } from 'next/server';
import { getCafeBySlug } from '@/lib/db/multi-tenant';

/**
 * GET /api/public/cafe/[slug]
 * Public endpoint - no auth required
 * Returns cafe details and menu for QR code scanning
 */

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    if (!slug) {
      return NextResponse.json(
        { error: 'Cafe slug required' },
        { status: 400 }
      );
    }

    const cafe = await getCafeBySlug(slug);

    if (!cafe || !cafe.isActive) {
      return NextResponse.json(
        { error: 'Cafe not found' },
        { status: 404 }
      );
    }

    // Remove sensitive data from response
    const { ownerId, ...cafeData } = cafe;

    return NextResponse.json({
      success: true,
      data: cafeData,
    });
  } catch (error) {
    console.error('Error fetching cafe:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cafe' },
      { status: 500 }
    );
  }
}
