import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { verifyCafeOwnerAccess } from '@/lib/auth/auth-utils';
import { checkAIRateLimit } from '@/lib/db/multi-tenant';
import {
  generateSpecialOffers,
  generateMarketingCaption,
  generateBusinessInsights,
  generateHomepageText,
} from '@/lib/ai/ai-service';
import {
  GenerateOffersSchema,
  GenerateMarketingCaptionSchema,
  GenerateInsightsSchema,
} from '@/lib/validations';

// Helper to verify and check rate limit
async function verifyAndCheckLimit(userId: string, cafeId: string) {
  if (!userId) {
    return {
      error: 'Unauthorized',
      status: 401,
    };
  }

  const hasAccess = await verifyCafeOwnerAccess(cafeId);

  if (!hasAccess) {
    return {
      error: 'Forbidden',
      status: 403,
    };
  }

  const canMakeRequest = await checkAIRateLimit(cafeId);

  if (!canMakeRequest) {
    return {
      error: 'Rate limit exceeded. Max 10 AI requests per hour.',
      status: 429,
    };
  }

  return null;
}

/**
 * POST /api/owner/cafes/[cafeId]/ai/generate-offers
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { cafeId: string } }
) {
  try {
    const session = await auth();
    const userId = session?.userId;
    const cafeId = params.cafeId;

    const verifyError = await verifyAndCheckLimit(userId!, cafeId);

    if (verifyError) {
      return NextResponse.json(
        { error: verifyError.error },
        { status: verifyError.status }
      );
    }

    const body = await request.json();

    // Validate input
    const validatedData = GenerateOffersSchema.parse(body);

    const result = await generateSpecialOffers(
      cafeId,
      validatedData.cafeDescription,
      validatedData.menuContext
    );

    return NextResponse.json({
      success: true,
      data: JSON.parse(result),
    });
  } catch (error: any) {
    console.error('Error generating offers:', error);

    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to generate offers' },
      { status: 500 }
    );
  }
}
