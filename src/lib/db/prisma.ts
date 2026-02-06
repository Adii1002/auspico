import { PrismaClient } from '@prisma/client';

/**
 * Singleton instance of Prisma Client
 * Ensures only one connection to the database
 */
declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

export const prisma = global.prisma || new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  global.prisma = prisma;
}

export default prisma;
