import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * AI Service for Digital Cafe Platform
 * Handles structured AI requests with validation
 */

interface GenerateMenuRequest {
  cafeType: string;
  cuisineType: string;
  numberOfItems?: number;
}

interface GenerateMenuResponse {
  items: Array<{
    name: string;
    description: string;
    price: number;
    category: string;
    isVegetarian: boolean;
    isSpicy: boolean;
  }>;
}

/**
 * Generate full menu from cafe description
 */
export async function generateMenuFromPrompt(
  cafeId: string,
  request: GenerateMenuRequest
): Promise<GenerateMenuResponse | null> {
  try {
    const prompt = `Create a diverse and appealing menu for a ${request.cafeType} cafe specializing in ${request.cuisineType} cuisine. 
    Generate ${request.numberOfItems || 15} menu items with realistic prices. 
    
    Return as valid JSON array with objects containing: name, description, price, category, isVegetarian, isSpicy.
    Return ONLY valid JSON, no markdown.`;

    const message = await (openai as any).chat.completions.create({
      model: 'gpt-4-turbo',
      max_tokens: 2000,
      messages: [{ role: 'user', content: prompt }],
    });

    const jsonMatch = (message.choices[0].message.content as string).match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error('Could not parse JSON');

    const menuItems = JSON.parse(jsonMatch[0]) as GenerateMenuResponse['items'];
    console.log(`Generated menu for cafe ${cafeId}: ${menuItems.length} items`);
    return { items: menuItems };
  } catch (error) {
    console.error(`Failed to generate menu for cafe ${cafeId}:`, error);
    throw error;
  }
}

/**
 * Generate special offers and combos
 */
export async function generateSpecialOffers(
  cafeId: string,
  cafeDescription: string,
  menuContext: string
): Promise<string> {
  try {
    const prompt = `Generate 3-5 creative offers for a cafe: ${cafeDescription}. Menu: ${menuContext}`;

    const message = await (openai as any).chat.completions.create({
      model: 'gpt-4-turbo',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }],
    });

    console.log(`Generated offers for cafe ${cafeId}`);
    return message.choices[0].message.content as string;
  } catch (error) {
    console.error(`Failed to generate offers for cafe ${cafeId}:`, error);
    throw error;
  }
}

/**
 * Generate Instagram/Social Media captions
 */
export async function generateMarketingCaption(
  cafeId: string,
  dishName: string,
  dishDescription: string
): Promise<string> {
  try {
    const prompt = `Generate 3 Instagram captions for "${dishName}": ${dishDescription}. Use emojis and CTA.`;

    const message = await (openai as any).chat.completions.create({
      model: 'gpt-4-turbo',
      max_tokens: 500,
      messages: [{ role: 'user', content: prompt }],
    });

    console.log(`Generated captions for ${dishName} at cafe ${cafeId}`);
    return message.choices[0].message.content as string;
  } catch (error) {
    console.error(`Failed to generate captions for cafe ${cafeId}:`, error);
    throw error;
  }
}

/**
 * Generate business insights from analytics
 */
export async function generateBusinessInsights(
  cafeId: string,
  analyticsData: Record<string, unknown>
): Promise<string> {
  try {
    const prompt = `Analyze this cafe analytics and provide 5 actionable insights: ${JSON.stringify(analyticsData)}`;

    const message = await (openai as any).chat.completions.create({
      model: 'gpt-4-turbo',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }],
    });

    console.log(`Generated insights for cafe ${cafeId}`);
    return message.choices[0].message.content as string;
  } catch (error) {
    console.error(`Failed to generate insights for cafe ${cafeId}:`, error);
    throw error;
  }
}

/**
 * Generate homepage marketing text
 */
export async function generateHomepageText(
  cafeId: string,
  cafeName: string,
  cafeType: string
): Promise<string> {
  try {
    const prompt = `Generate homepage hero text for a ${cafeType} cafe named "${cafeName}". Return JSON with headline, subheadline, cta.`;

    const message = await (openai as any).chat.completions.create({
      model: 'gpt-4-turbo',
      max_tokens: 300,
      messages: [{ role: 'user', content: prompt }],
    });

    console.log(`Generated homepage text for cafe ${cafeId}`);
    return message.choices[0].message.content as string;
  } catch (error) {
    console.error(`Failed to generate homepage text for cafe ${cafeId}:`, error);
    throw error;
  }
}

/**
 * Log AI request (simplified - console logging only)
 */
export async function logAIRequest(
  cafeId: string,
  requestType: string,
  prompt: string,
  response: string | null,
  tokens: number,
  status: string,
  error?: string
) {
  console.log(`[AI Log] ${cafeId} - ${requestType} - ${status}${error ? ` - ${error}` : ''}`);
}
