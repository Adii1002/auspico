import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { verifyCafeOwnerAccess } from '@/lib/auth/auth-utils';
import { checkAIRateLimit } from '@/lib/db/multi-tenant';
import {
  generateMarketingCaption,
  generateBusinessInsights,
  generateHomepageText,
} from '@/lib/ai/ai-service';
import {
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
 * POST /api/owner/cafes/[cafeId]/ai/marketing-caption
 * Generate social media captions
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { cafeId: string } }
) {
  try {
    const session = await auth();
    const userId = session?.userId;
    const cafeId = params.cafeId;
    const pathname = request.nextUrl.pathname;

    const verifyError = await verifyAndCheckLimit(userId!, cafeId);

    if (verifyError) {
      return NextResponse.json(
        { error: verifyError.error },
        { status: verifyError.status }
      );
    }

    const body = await request.json();

    if (pathname.includes('marketing-caption')) {
      // Marketing caption endpoint
      const validatedData = GenerateMarketingCaptionSchema.parse(body);

      const result = await generateMarketingCaption(
        cafeId,
        validatedData.dishName,
        validatedData.dishDescription
      );

      return NextResponse.json({
        success: true,
        data: JSON.parse(result),
      });
    } else if (pathname.includes('business-insights')) {
      // Business insights endpoint
      const validatedData = GenerateInsightsSchema.parse(body);

      const result = await generateBusinessInsights(
        cafeId,
        validatedData.analyticsData
      );

      return NextResponse.json({
        success: true,
        data: JSON.parse(result),
      });
    } else if (pathname.includes('homepage-text')) {
      // Homepage text endpoint
      const validatedData = body;

      const result = await generateHomepageText(
        cafeId,
        validatedData.cafeName,
        validatedData.cafeType
      );

      return NextResponse.json({
        success: true,
        data: JSON.parse(result),
      });
    }

    return NextResponse.json(
      { error: 'Unknown AI endpoint' },
      { status: 400 }
    );
  } catch (error: any) {
    console.error('Error generating content:', error);

    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to generate content' },
      { status: 500 }
    );
  }
}
