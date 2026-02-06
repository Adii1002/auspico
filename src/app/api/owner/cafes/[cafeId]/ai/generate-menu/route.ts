import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { verifyCafeOwnerAccess } from '@/lib/auth/auth-utils';
import { checkAIRateLimit } from '@/lib/db/multi-tenant';
import {
  generateMenuFromPrompt,
  generateSpecialOffers,
  generateMarketingCaption,
  generateBusinessInsights,
} from '@/lib/ai/ai-service';
import {
  GenerateMenuSchema,
  GenerateOffersSchema,
  GenerateMarketingCaptionSchema,
  GenerateInsightsSchema,
} from '@/lib/validations';

/**
 * POST /api/owner/cafes/[cafeId]/ai/generate-menu
 * Generate menu items using AI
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

    // Rate limiting
    const canMakeRequest = await checkAIRateLimit(cafeId);

    if (!canMakeRequest) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Max 10 AI requests per hour.' },
        { status: 429 }
      );
    }

    const body = await request.json();

    // Validate input
    const validatedData = GenerateMenuSchema.parse(body);

    const result = await generateMenuFromPrompt(cafeId, validatedData);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error('Error generating menu:', error);

    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to generate menu' },
      { status: 500 }
    );
  }
}
