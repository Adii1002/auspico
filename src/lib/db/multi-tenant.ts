import { prisma } from './prisma';

/**
 * Multi-tenant utilities for strict data isolation
 * Ensures cafe data is properly scoped
 */

/**
 * Get cafe by slug (used for QR code URLs)
 * Public API - no auth required (customer views)
 */
export async function getCafeBySlug(slug: string) {
  return prisma.cafe.findUnique({
    where: { slug },
    include: {
      menuCategories: {
        where: { isActive: true },
        include: {
          items: {
            orderBy: { popularity: 'desc' },
          },
        },
        orderBy: { displayOrder: 'asc' },
      },
      promotions: {
        where: {
          isActive: true,
          startDate: { lte: new Date() },
          endDate: { gte: new Date() },
        },
      },
    },
  });
}

/**
 * Get cafe by ID with full details
 * Owner/Admin API - requires authorization
 */
export async function getCafeById(cafeId: string) {
  return prisma.cafe.findUnique({
    where: { id: cafeId },
    include: {
      owner: {
        select: { id: true, name: true, email: true },
      },
      menuCategories: true,
      menuItems: true,
      _count: {
        select: { customers: true, activities: true },
      },
    },
  });
}

/**
 * Verify cafe ownership (security check)
 * Used in middleware to ensure user owns the cafe
 */
export async function verifyCafeOwnership(cafeId: string, userId: string) {
  const cafe = await prisma.cafe.findFirst({
    where: {
      id: cafeId,
      ownerId: userId,
    },
  });
  return cafe !== null;
}

/**
 * Get user's cafes (for cafe owners)
 * Ensures users only see their own cafes
 */
export async function getUserCafes(userId: string) {
  return prisma.cafe.findMany({
    where: { ownerId: userId },
    include: {
      _count: {
        select: { customers: true, activities: true, menuItems: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

/**
 * Strict menu item access within cafe tenant
 * Prevents cross-cafe data access
 */
export async function getCafeMenuItems(cafeId: string, options = {}) {
  return prisma.menuItem.findMany({
    where: { cafeId },
    include: {
      category: true,
    },
    ...options,
  });
}

/**
 * Strict customer analytics access within cafe tenant
 * Customer data is strictly scoped to the cafe
 * IMPORTANT: Admin cannot access customer data
 */
export async function getCafeCustomerAnalytics(cafeId: string, days = 30) {
  const sinceDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const [totalVisitors, activityBreakdown, trendingItems] = await Promise.all([
    prisma.customer.count({
      where: {
        cafeId,
        lastVisitAt: { gte: sinceDate },
      },
    }),

    prisma.customerActivity.groupBy({
      by: ['activityType'],
      where: {
        cafeId,
        createdAt: { gte: sinceDate },
      },
      _count: {
        id: true,
      },
    }),

    prisma.customerActivity.groupBy({
      by: ['itemName'],
      where: {
        cafeId,
        activityType: 'ITEM_VIEW',
        createdAt: { gte: sinceDate },
      },
      _count: {
        id: true,
      },
      orderBy: {
        _count: { id: 'desc' },
      },
      take: 10,
    }),
  ]);

  return {
    totalVisitors,
    activityBreakdown,
    trendingItems,
  };
}

/**
 * SECURITY: Prevent admin from accessing cafe revenue/billing
 * Admin can only view technical system metrics
 */
export async function getAdminSystemMetrics() {
  const [totalCafes, totalUsers, totalRequests] = await Promise.all([
    prisma.cafe.count(),
    prisma.user.count(),
    prisma.aiRequest.count(),
  ]);

  return {
    totalCafes,
    totalUsers,
    totalRequests,
    timestamp: new Date(),
  };
}

/**
 * Rate limiting check for AI API calls
 * Prevents abuse
 */
export async function checkAIRateLimit(cafeId: string, maxPerHour = 10) {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

  const requestCount = await prisma.aiRequest.count({
    where: {
      cafeId,
      createdAt: { gte: oneHourAgo },
    },
  });

  return requestCount < maxPerHour;
}
