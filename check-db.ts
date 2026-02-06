import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkDatabase() {
  try {
    console.log('🔍 Checking database...\n');
    
    // Check cafes
    const cafes = await prisma.cafe.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        ownerId: true,
      },
    });
    
    console.log(`Found ${cafes.length} cafe(s):`);
    cafes.forEach(cafe => {
      console.log(`- ${cafe.name} (slug: ${cafe.slug}, ownerId: ${cafe.ownerId})`);
    });
    
    // Check users
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
      },
    });
    
    console.log(`\nFound ${users.length} user(s):`);
    users.forEach(user => {
      console.log(`- ${user.email} (role: ${user.role}, id: ${user.id})`);
    });
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkDatabase();
