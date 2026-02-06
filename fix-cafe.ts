import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fixCafe() {
  try {
    const cafe = await prisma.cafe.findUnique({
      where: { slug: 'artisan-coffee' },
      select: {
        id: true,
        name: true,
        slug: true,
        isActive: true,
      },
    });

    console.log('Current cafe status:', cafe);

    if (cafe && !cafe.isActive) {
      const updated = await prisma.cafe.update({
        where: { slug: 'artisan-coffee' },
        data: { isActive: true },
      });
      console.log('\n✅ Cafe activated!', updated);
    } else if (cafe && cafe.isActive) {
      console.log('\n✅ Cafe is already active!');
    } else {
      console.log('\n❌ Cafe not found');
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fixCafe();
