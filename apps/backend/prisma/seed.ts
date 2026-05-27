import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Seed Admin User
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@bbqmenu.com';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'AdminPassword123!';

  const existingAdmin = await prisma.adminUser.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await prisma.adminUser.create({
      data: {
        email: adminEmail,
        passwordHash,
      },
    });
    console.log(`Admin user created: ${adminEmail}`);
  } else {
    console.log('Admin user already exists.');
  }

  // 2. Seed Categories
  const categoriesData = [
    { name: 'Chicken' },
    { name: 'Beef' },
    { name: 'Sausage' },
    { name: 'Drinks' },
  ];

  const categories = [];
  for (const cat of categoriesData) {
    const created = await prisma.category.upsert({
      where: { name: cat.name },
      update: {},
      create: cat,
    });
    categories.push(created);
    console.log(`Category verified/created: ${cat.name}`);
  }

  // Find category IDs
  const chickenId = categories.find((c) => c.name === 'Chicken')?.id;
  const beefId = categories.find((c) => c.name === 'Beef')?.id;
  const sausageId = categories.find((c) => c.name === 'Sausage')?.id;
  const drinksId = categories.find((c) => c.name === 'Drinks')?.id;

  // 3. Seed Menu Items if empty
  const itemsCount = await prisma.menuItem.count();
  if (itemsCount === 0) {
    const menuItems = [
      {
        name: 'Spicy Honey Glazed Wings',
        description: 'Juicy chicken wings glazed with our signature spicy honey sauce, grilled over hot charcoal. (3 pcs)',
        price: 15.00,
        imageUrl: null,
        available: true,
        categoryId: chickenId!,
      },
      {
        name: 'Charcoal Grilled Chicken Skewer',
        description: 'Tender chicken thighs marinated in local spices and grilled to perfection. Served with dipping sauce.',
        price: 8.00,
        imageUrl: null,
        available: true,
        categoryId: chickenId!,
      },
      {
        name: 'Black Pepper Beef Ribs',
        description: 'Slow-smoked premium beef ribs slathered in a robust black pepper glaze. Melt-in-your-mouth texture.',
        price: 35.00,
        imageUrl: null,
        available: true,
        categoryId: beefId!,
      },
      {
        name: 'Smoked Beef Brisket Skewer',
        description: 'Juicy cubes of smoked brisket alternated with onions and peppers. Glazed with BBQ sauce.',
        price: 12.00,
        imageUrl: null,
        available: false, // Sold Out
        categoryId: beefId!,
      },
      {
        name: 'Jumbo Cheese Sausage',
        description: 'Giant smoked sausage stuffed with premium cheddar cheese that melts with every bite.',
        price: 7.00,
        imageUrl: null,
        available: true,
        categoryId: sausageId!,
      },
      {
        name: 'Iced Lemon Tea',
        description: 'Brewed black tea infused with fresh lemons. Super refreshing for outdoor BBQ eating!',
        price: 4.50,
        imageUrl: null,
        available: true,
        categoryId: drinksId!,
      },
      {
        name: 'Fresh Coconut Water',
        description: 'Cold fresh coconut water served in a cup. Natural hydration.',
        price: 6.00,
        imageUrl: null,
        available: true,
        categoryId: drinksId!,
      },
    ];

    for (const item of menuItems) {
      await prisma.menuItem.create({
        data: item,
      });
      console.log(`Menu item seeded: ${item.name}`);
    }
  }

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
