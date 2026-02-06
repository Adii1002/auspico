import { auth } from '@clerk/nextjs/server';
import { prisma } from '../db/prisma';

/**
 * Get current authenticated user
 */
export async function getCurrentUser() {
  const session = await auth();
  const userId = session?.userId;

  if (!userId) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      ownedCafes: {
        select: { id: true, name: true, slug: true },
      },
    },
  });

  return user;
}

/**
 * Check if user is admin
 */
export async function isAdmin(userId?: string) {
  const session = await auth();
  const authUserId = session?.userId;
  const id = userId || authUserId;

  if (!id) return false;

  const user = await prisma.user.findUnique({
    where: { id },
  });

  return user?.role === 'ADMIN';
}

/**
 * Check if user is cafe owner
 */
export async function isCafeOwner(userId?: string) {
  const session = await auth();
  const authUserId = session?.userId;
  const id = userId || authUserId;

  if (!id) return false;

  const user = await prisma.user.findUnique({
    where: { id },
  });

  return user?.role === 'CAFE_OWNER';
}

/**
 * Verify user can access cafe
 */
export async function canAccessCafe(cafeId: string) {
  const user = await getCurrentUser();

  if (!user) return false;

  // Admin can access all cafes
  if (user.role === 'ADMIN') {
    return true;
  }

  // Cafe owner can only access their own cafe
  return user.ownedCafes.some((cafe: { id: string }) => cafe.id === cafeId);
}

/**
 * Verify user is cafe owner for specific cafe
 */
export async function verifyCafeOwnerAccess(cafeId: string) {
  const user = await getCurrentUser();

  if (!user || user.role !== 'CAFE_OWNER') {
    return false;
  }

  return user.ownedCafes.some((cafe: { id: string }) => cafe.id === cafeId);
}

/**
 * Get user role
 */
export async function getUserRole(userId?: string) {
  const session = await auth();
  const authUserId = session?.userId;
  const id = userId || authUserId;

  if (!id) return null;

  const user = await prisma.user.findUnique({
    where: { id },
  });

  return user?.role || null;
}
