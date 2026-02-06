import { z } from 'zod';

/**
 * Validation schemas for the Digital Cafe Platform
 * Ensures data integrity and security
 */

// ==============================================================
// CAFE SCHEMAS
// ==============================================================

export const CreateCafeSchema = z.object({
  name: z.string().min(2).max(100),
  slug: z.string().min(3).max(50).regex(/^[a-z0-9-]+$/),
  email: z.string().email(),
  phone: z.string().optional(),
  website: z.string().url().optional(),
  description: z.string().max(500).optional(),
});

export const UpdateCafeSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  website: z.string().url().optional(),
  description: z.string().max(500).optional(),
  logoUrl: z.string().url().optional(),
  heroImageUrl: z.string().url().optional(),
  primaryColor: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
  secondaryColor: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
  fontFamily: z.string().optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().optional(),
});

export const UpdateCafeBrandingSchema = z.object({
  logoUrl: z.string().url().optional(),
  heroImageUrl: z.string().url().optional(),
  primaryColor: z.string().regex(/^#[0-9A-F]{6}$/i),
  secondaryColor: z.string().regex(/^#[0-9A-F]{6}$/i),
  fontFamily: z.string(),
});

export type CreateCafeInput = z.infer<typeof CreateCafeSchema>;
export type UpdateCafeInput = z.infer<typeof UpdateCafeSchema>;
export type UpdateCafeBrandingInput = z.infer<typeof UpdateCafeBrandingSchema>;

// ==============================================================
// MENU SCHEMAS
// ==============================================================

export const CreateMenuCategorySchema = z.object({
  name: z.string().min(2).max(50),
  description: z.string().max(200).optional(),
  displayOrder: z.number().int().default(0),
});

export const UpdateMenuCategorySchema = z.object({
  name: z.string().min(2).max(50).optional(),
  description: z.string().max(200).optional(),
  displayOrder: z.number().int().optional(),
  isActive: z.boolean().optional(),
});

export const CreateMenuItemSchema = z.object({
  categoryId: z.string().cuid(),
  name: z.string().min(2).max(100),
  description: z.string().max(500).optional(),
  price: z.number().positive(),
  imageUrl: z.string().url().optional(),
  isVegetarian: z.boolean().default(false),
  isVegan: z.boolean().default(false),
  isSpicy: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  isTrending: z.boolean().default(false),
  isSpecial: z.boolean().default(false),
});

export const UpdateMenuItemSchema = z.object({
  categoryId: z.string().cuid().optional(),
  name: z.string().min(2).max(100).optional(),
  description: z.string().max(500).optional(),
  price: z.number().positive().optional(),
  imageUrl: z.string().url().optional(),
  isVegetarian: z.boolean().optional(),
  isVegan: z.boolean().optional(),
  isSpicy: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  isTrending: z.boolean().optional(),
  isSpecial: z.boolean().optional(),
});

export type CreateMenuCategoryInput = z.infer<typeof CreateMenuCategorySchema>;
export type UpdateMenuCategoryInput = z.infer<typeof UpdateMenuCategorySchema>;
export type CreateMenuItemInput = z.infer<typeof CreateMenuItemSchema>;
export type UpdateMenuItemInput = z.infer<typeof UpdateMenuItemSchema>;

// ==============================================================
// PROMOTION SCHEMAS
// ==============================================================

export const CreatePromotionSchema = z.object({
  title: z.string().min(2).max(100),
  description: z.string().max(500).optional(),
  code: z.string().max(20).optional(),
  discountType: z.enum(['PERCENTAGE', 'FIXED_AMOUNT', 'BUY_ONE_GET_ONE', 'COMBO']),
  discountValue: z.number().positive(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
});

export type CreatePromotionInput = z.infer<typeof CreatePromotionSchema>;

// ==============================================================
// AI SCHEMAS
// ==============================================================

export const GenerateMenuSchema = z.object({
  cafeType: z.string().min(2).max(50),
  cuisineType: z.string().min(2).max(50),
  numberOfItems: z.number().int().min(5).max(50).default(15),
});

export const GenerateOffersSchema = z.object({
  cafeDescription: z.string().max(500),
  menuContext: z.string().max(2000),
});

export const GenerateMarketingCaptionSchema = z.object({
  dishName: z.string().min(2).max(100),
  dishDescription: z.string().max(500),
});

export const GenerateInsightsSchema = z.object({
  analyticsData: z.record(z.string(), z.unknown()),
});

export type GenerateMenuInput = z.infer<typeof GenerateMenuSchema>;
export type GenerateOffersInput = z.infer<typeof GenerateOffersSchema>;
export type GenerateMarketingCaptionInput = z.infer<typeof GenerateMarketingCaptionSchema>;
export type GenerateInsightsInput = z.infer<typeof GenerateInsightsSchema>;

// ==============================================================
// USER SCHEMAS
// ==============================================================

export const CreateUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2).max(100),
  role: z.enum(['ADMIN', 'CAFE_OWNER']).default('CAFE_OWNER'),
});

export type CreateUserInput = z.infer<typeof CreateUserSchema>;
