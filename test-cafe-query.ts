import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testQuery() {
  try {
    const cafe = await prisma.cafe.findUnique({
      where: { slug: 'artisan-coffee' },
      include: {
        menuCategories: {
          where: { isActive: true },
          include: {
            items: {
              where: { isActive: true },
              orderBy: { displayOrder: 'asc' },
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

    console.log('Cafe found:', !!cafe);
    if (cafe) {
      console.log('Cafe name:', cafe.name);
      console.log('Menu categories:', cafe.menuCategories.length);
      cafe.menuCategories.forEach(cat => {
        console.log(`  - ${cat.name}: ${cat.items.length} items`);
      });
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testQuery();
