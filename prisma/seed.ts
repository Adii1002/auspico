import { prisma } from '@/lib/db/prisma';

/**
 * Seed script - Run with: npx ts-node prisma/seed.ts
 * Creates demo data for testing
 */

async function main() {
  console.log('Starting database seed...');

  // Create admin user (if doesn't exist)
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@cafe-platform.com';
  let admin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!admin) {
    admin = await prisma.user.create({
      data: {
        id: 'admin_user_001',
        clerkId: 'admin_user_001',
        email: adminEmail,
        name: 'Admin User',
        role: ('ADMIN' as any),
      },
    });
    console.log('✓ Created admin user');
  }

  // Create demo cafe owner
  // Note: This user needs to be created in Clerk separately
  // Email: demo@cafe.com | Password: Demo@123456
  let cafeOwner = await prisma.user.findUnique({
    where: { email: 'demo@cafe.com' },
  });

  if (!cafeOwner) {
    cafeOwner = await prisma.user.create({
      data: {
        id: 'demo_owner_001',
        clerkId: 'demo_owner_001',
        email: 'demo@cafe.com',
        name: 'Demo Cafe Owner',
        role: ('CAFE_OWNER' as any),
      },
    });
    console.log('✓ Created demo cafe owner (demo@cafe.com)');
  }

  // Create demo cafe
  let cafe = await prisma.cafe.findUnique({
    where: { slug: 'artisan-coffee' },
  });

  if (!cafe) {
    cafe = await prisma.cafe.create({
      data: {
        name: 'Artisan Coffee House',
        slug: 'artisan-coffee',
        email: 'hello@artisancoffee.com',
        phone: '+91-98765-43210',
        website: 'https://artisancoffee.com',
        description: 'A cozy neighborhood cafe serving premium artisanal coffee, fresh pastries, and delicious meals in a warm, welcoming atmosphere.',
        ownerId: cafeOwner.id,
        primaryColor: '#8B4513',
        secondaryColor: '#D2691E',
        fontFamily: 'inter',
        subscriptionPlan: 'pro',
        isActive: true,
      },
    });
    console.log('✓ Created demo cafe: Artisan Coffee House');
  }

  // Create menu categories
  const categories = [
    { name: 'Hot Beverages', description: 'Premium coffee and tea' },
    { name: 'Cold Beverages', description: 'Refreshing cold drinks' },
    { name: 'Pastries & Bakery', description: 'Fresh baked goods daily' },
    { name: 'Breakfast', description: 'Morning specials' },
    { name: 'Lunch', description: 'Sandwiches and salads' },
    { name: 'Desserts', description: 'Sweet treats' },
  ];

  let createdCategories = [];
  for (const cat of categories) {
    const existing = await prisma.menuCategory.findFirst({
      where: {
        cafeId: cafe.id,
        name: cat.name,
      },
    });

    if (!existing) {
      const created = await prisma.menuCategory.create({
        data: {
          cafeId: cafe.id,
          name: cat.name,
          description: cat.description,
        },
      });
      createdCategories.push(created);
    } else {
      createdCategories.push(existing);
    }
  }
  console.log(`✓ Created ${createdCategories.length} menu categories`);

  // Create menu items
  const items = [
    {
      categoryName: 'Hot Beverages',
      items: [
        {
          name: 'Espresso',
          description: 'Rich, bold single shot of premium Italian espresso',
          price: 99,
          isVegetarian: true,
          isFeatured: true,
          popularity: 95,
        },
        {
          name: 'Cappuccino',
          description: 'Perfect blend of espresso, steamed milk, and foam',
          price: 149,
          isVegetarian: true,
          isTrending: true,
          popularity: 90,
        },
        {
          name: 'Café Latte',
          description: 'Smooth espresso with creamy steamed milk',
          price: 169,
          isVegetarian: true,
          popularity: 85,
        },
        {
          name: 'Masala Chai',
          description: 'Traditional Indian spiced tea',
          price: 79,
          isVegetarian: true,
          isSpicy: true,
          popularity: 88,
        },
        {
          name: 'Hot Chocolate',
          description: 'Rich Belgian chocolate with whipped cream',
          price: 129,
          isVegetarian: true,
          popularity: 75,
        },
      ],
    },
    {
      categoryName: 'Cold Beverages',
      items: [
        {
          name: 'Iced Americano',
          description: 'Chilled espresso over ice',
          price: 139,
          isVegetarian: true,
          isFeatured: true,
          popularity: 80,
        },
        {
          name: 'Cold Coffee',
          description: 'Classic cold coffee with ice cream',
          price: 159,
          isVegetarian: true,
          isTrending: true,
          popularity: 92,
        },
        {
          name: 'Mango Smoothie',
          description: 'Fresh mango blended with yogurt',
          price: 179,
          isVegetarian: true,
          popularity: 78,
        },
      ],
    },
    {
      categoryName: 'Pastries & Bakery',
      items: [
        {
          name: 'Butter Croissant',
          description: 'Flaky, buttery French croissant',
          price: 89,
          isVegetarian: true,
          isFeatured: true,
          popularity: 82,
        },
        {
          name: 'Chocolate Muffin',
          description: 'Moist chocolate chip muffin',
          price: 79,
          isVegetarian: true,
          popularity: 77,
        },
        {
          name: 'Blueberry Cheesecake',
          description: 'Creamy cheesecake with blueberry topping',
          price: 199,
          isVegetarian: true,
          isSpecial: true,
          popularity: 88,
        },
      ],
    },
    {
      categoryName: 'Breakfast',
      items: [
        {
          name: 'Classic Pancakes',
          description: 'Fluffy pancakes with maple syrup',
          price: 149,
          isVegetarian: true,
          popularity: 80,
        },
        {
          name: 'Masala Omelette',
          description: 'Indian-style spiced omelette',
          price: 129,
          isVegetarian: false,
          isSpicy: true,
          popularity: 75,
        },
      ],
    },
    {
      categoryName: 'Lunch',
      items: [
        {
          name: 'Grilled Sandwich',
          description: 'Toasted sandwich with cheese and vegetables',
          price: 149,
          isVegetarian: true,
          isTrending: true,
          popularity: 85,
        },
        {
          name: 'Caesar Salad',
          description: 'Fresh romaine with parmesan and croutons',
          price: 179,
          isVegetarian: true,
          popularity: 70,
        },
      ],
    },
    {
      categoryName: 'Desserts',
      items: [
        {
          name: 'Tiramisu',
          description: 'Classic Italian coffee-flavored dessert',
          price: 219,
          isVegetarian: true,
          isSpecial: true,
          popularity: 90,
        },
        {
          name: 'Brownie with Ice Cream',
          description: 'Warm chocolate brownie with vanilla ice cream',
          price: 159,
          isVegetarian: true,
          isFeatured: true,
          popularity: 87,
        },
      ],
    },
  ];

  for (const itemGroup of items) {
    const category = createdCategories.find(
      (c) => c.name === itemGroup.categoryName
    );
    if (!category) continue;

    for (const item of itemGroup.items) {
      const existing = await prisma.menuItem.findFirst({
        where: {
          cafeId: cafe.id,
          categoryId: category.id,
          name: item.name,
        },
      });

      if (!existing) {
        await prisma.menuItem.create({
          data: {
            cafeId: cafe.id,
            categoryId: category.id,
            ...item,
          },
        });
      }
    }
  }
  console.log('✓ Created demo menu items');

  console.log('\n✨ Database seed completed successfully!');
  console.log('\n📋 Demo Cafe Details:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🏪 Cafe Name: Artisan Coffee House');
  console.log('🔗 URL Slug: artisan-coffee');
  console.log('🌐 Public Menu: http://localhost:3000/cafe/artisan-coffee');
  console.log('\n👤 Owner Login Credentials:');
  console.log('   Email: demo@cafe.com');
  console.log('   Password: Demo@123456');
  console.log('   (Create this user in Clerk first!)');
  console.log('\n📊 Dashboard: http://localhost:3000/dashboard');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
