import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function giveAccessToCafe() {
  try {
    console.log('🔍 Finding user...\n');
    
    // Find the user by email
    const user = await prisma.user.findUnique({
      where: { email: 'adityakamble021@gmail.com' },
      select: { id: true, email: true, name: true },
    });

    if (!user) {
      console.log('❌ User not found with email: adityakamble021@gmail.com');
      return;
    }

    console.log('✅ User found:', user);

    // Update the cafe ownership
    const updatedCafe = await prisma.cafe.update({
      where: { slug: 'artisan-coffee' },
      data: { ownerId: user.id },
      select: { id: true, name: true, slug: true, ownerId: true },
    });

    console.log('\n✅ Cafe access granted!');
    console.log('Cafe Details:');
    console.log(`  Name: ${updatedCafe.name}`);
    console.log(`  Slug: ${updatedCafe.slug}`);
    console.log(`  Owner ID: ${updatedCafe.ownerId}`);
    console.log(`  Owner Email: ${user.email}`);
    console.log('\n🎉 Access granted to adityakamble021@gmail.com for Artisan Coffee House');
    console.log('You can now manage this cafe from your dashboard!');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

giveAccessToCafe();
