import { PrismaClient } from '@prisma/client';
import { hashPassword } from './utils/auth';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create menu items
  const menuItems = await Promise.all([
    // Nigiri
    prisma.menuItem.create({
      data: {
        nameDE: 'Lachs Nigiri',
        nameEN: 'Salmon Nigiri',
        nameRU: 'Нигири с лососем',
        descriptionDE: 'Frischer norwegischer Lachs auf perfekt gewürztem Sushi-Reis',
        descriptionEN: 'Fresh Norwegian salmon on perfectly seasoned sushi rice',
        descriptionRU: 'Свежий норвежский лосось на идеально приправленном рисе для суши',
        category: 'NIGIRI',
        price: 3.50,
        thumbnailImage: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400',
        fullImage: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800',
        ingredients: ['Lachs', 'Sushi-Reis', 'Wasabi'],
        allergens: ['FISH'],
        calories: 64,
        protein: 6.2,
        carbs: 8.4,
        fat: 0.9,
        fiber: 0.1,
        sugar: 0.2,
        salt: 0.1,
        spicyLevel: 0,
        isVegan: false,
        isVegetarian: false,
        isGlutenFree: true,
        preparationTime: 5,
        popularity: 95,
        tags: ['Bestseller', 'Chef Empfehlung'],
      },
    }),
    
    prisma.menuItem.create({
      data: {
        nameDE: 'Thunfisch Nigiri',
        nameEN: 'Tuna Nigiri',
        nameRU: 'Нигири с тунцом',
        descriptionDE: 'Zarter Thunfisch auf Sushi-Reis, ein Klassiker',
        descriptionEN: 'Tender tuna on sushi rice, a classic',
        descriptionRU: 'Нежный тунец на рисе для суши, классика',
        category: 'NIGIRI',
        price: 4.00,
        thumbnailImage: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400',
        fullImage: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800',
        ingredients: ['Thunfisch', 'Sushi-Reis', 'Wasabi'],
        allergens: ['FISH'],
        calories: 68,
        protein: 7.5,
        carbs: 8.4,
        fat: 0.5,
        fiber: 0.1,
        sugar: 0.2,
        salt: 0.1,
        spicyLevel: 0,
        isVegan: false,
        isVegetarian: false,
        isGlutenFree: true,
        preparationTime: 5,
        popularity: 90,
        tags: ['Premium'],
      },
    }),

    // Maki
    prisma.menuItem.create({
      data: {
        nameDE: 'Avocado Maki',
        nameEN: 'Avocado Maki',
        nameRU: 'Маки с авокадо',
        descriptionDE: 'Cremige Avocado in knusprigem Nori gerollt',
        descriptionEN: 'Creamy avocado rolled in crispy nori',
        descriptionRU: 'Кремовое авокадо в хрустящих водорослях нори',
        category: 'MAKI',
        price: 5.50,
        thumbnailImage: 'https://images.unsplash.com/photo-1582450871972-ab5ca641643d?w=400',
        fullImage: 'https://images.unsplash.com/photo-1582450871972-ab5ca641643d?w=800',
        ingredients: ['Avocado', 'Sushi-Reis', 'Nori', 'Sesam'],
        allergens: [],
        calories: 140,
        protein: 2.0,
        carbs: 19.0,
        fat: 7.0,
        fiber: 3.0,
        sugar: 1.0,
        salt: 0.1,
        spicyLevel: 0,
        isVegan: true,
        isVegetarian: true,
        isGlutenFree: true,
        preparationTime: 5,
        popularity: 80,
        tags: ['Vegan', 'Gesund'],
      },
    }),

    // Uramaki
    prisma.menuItem.create({
      data: {
        nameDE: 'California Roll',
        nameEN: 'California Roll',
        nameRU: 'Калифорния ролл',
        descriptionDE: 'Inside-Out Roll mit Krabben, Avocado und Gurke',
        descriptionEN: 'Inside-out roll with crab, avocado and cucumber',
        descriptionRU: 'Ролл наизнанку с крабом, авокадо и огурцом',
        category: 'URAMAKI',
        price: 8.90,
        thumbnailImage: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400',
        fullImage: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800',
        ingredients: ['Surimi', 'Avocado', 'Gurke', 'Sushi-Reis', 'Nori', 'Sesam', 'Mayonnaise'],
        allergens: ['SHELLFISH', 'EGG', 'GLUTEN'],
        calories: 255,
        protein: 9.0,
        carbs: 38.0,
        fat: 7.0,
        fiber: 3.0,
        sugar: 5.0,
        salt: 0.8,
        spicyLevel: 0,
        isVegan: false,
        isVegetarian: false,
        isGlutenFree: false,
        preparationTime: 10,
        popularity: 92,
        tags: ['Klassiker', 'Beliebt'],
      },
    }),

    // Special Rolls
    prisma.menuItem.create({
      data: {
        nameDE: 'Dragon Roll',
        nameEN: 'Dragon Roll',
        nameRU: 'Ролл Дракон',
        descriptionDE: 'Garnelen-Tempura mit Avocado-Topping',
        descriptionEN: 'Shrimp tempura with avocado topping',
        descriptionRU: 'Темпура из креветок с авокадо',
        category: 'SPECIAL_ROLLS',
        price: 13.90,
        thumbnailImage: 'https://images.unsplash.com/photo-1580822184713-fc5400e7fe10?w=400',
        fullImage: 'https://images.unsplash.com/photo-1580822184713-fc5400e7fe10?w=800',
        ingredients: ['Garnelen-Tempura', 'Avocado', 'Gurke', 'Aal-Sauce', 'Sushi-Reis', 'Nori'],
        allergens: ['SHELLFISH', 'GLUTEN', 'SOY'],
        calories: 320,
        protein: 12.0,
        carbs: 42.0,
        fat: 11.0,
        fiber: 4.0,
        sugar: 6.0,
        salt: 1.2,
        spicyLevel: 0,
        isVegan: false,
        isVegetarian: false,
        isGlutenFree: false,
        preparationTime: 15,
        popularity: 88,
        tags: ['Premium', 'Instagram-worthy'],
      },
    }),

    // Sets
    prisma.menuItem.create({
      data: {
        nameDE: 'Sushi Set Deluxe',
        nameEN: 'Sushi Set Deluxe',
        nameRU: 'Суши сет Делюкс',
        descriptionDE: '24 Stück gemischtes Sushi für 2 Personen',
        descriptionEN: '24 pieces of mixed sushi for 2 people',
        descriptionRU: '24 штуки ассорти суши на 2 персоны',
        category: 'SETS',
        price: 42.90,
        thumbnailImage: 'https://images.unsplash.com/photo-1553621042-f6e147245754?w=400',
        fullImage: 'https://images.unsplash.com/photo-1553621042-f6e147245754?w=800',
        ingredients: ['Lachs', 'Thunfisch', 'Avocado', 'Gurke', 'Sushi-Reis', 'Nori'],
        allergens: ['FISH', 'SHELLFISH'],
        calories: 720,
        protein: 36.0,
        carbs: 96.0,
        fat: 18.0,
        fiber: 6.0,
        sugar: 8.0,
        salt: 2.4,
        spicyLevel: 0,
        isVegan: false,
        isVegetarian: false,
        isGlutenFree: false,
        preparationTime: 20,
        popularity: 95,
        tags: ['Teilen', 'Bestseller'],
      },
    }),

    // Appetizers
    prisma.menuItem.create({
      data: {
        nameDE: 'Edamame',
        nameEN: 'Edamame',
        nameRU: 'Эдамаме',
        descriptionDE: 'Gedämpfte Sojabohnen mit Meersalz',
        descriptionEN: 'Steamed soybeans with sea salt',
        descriptionRU: 'Вареные соевые бобы с морской солью',
        category: 'APPETIZERS',
        price: 4.50,
        thumbnailImage: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=400',
        fullImage: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=800',
        ingredients: ['Sojabohnen', 'Meersalz'],
        allergens: ['SOY'],
        calories: 122,
        protein: 11.0,
        carbs: 10.0,
        fat: 5.0,
        fiber: 5.0,
        sugar: 2.0,
        salt: 0.8,
        spicyLevel: 0,
        isVegan: true,
        isVegetarian: true,
        isGlutenFree: true,
        preparationTime: 5,
        popularity: 75,
        tags: ['Vegan', 'Gesund'],
      },
    }),

    // Soups
    prisma.menuItem.create({
      data: {
        nameDE: 'Miso Suppe',
        nameEN: 'Miso Soup',
        nameRU: 'Мисо суп',
        descriptionDE: 'Traditionelle japanische Suppe mit Tofu und Wakame',
        descriptionEN: 'Traditional Japanese soup with tofu and wakame',
        descriptionRU: 'Традиционный японский суп с тофу и вакаме',
        category: 'SOUPS',
        price: 3.90,
        thumbnailImage: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400',
        fullImage: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800',
        ingredients: ['Miso-Paste', 'Tofu', 'Wakame', 'Frühlingszwiebeln'],
        allergens: ['SOY'],
        calories: 84,
        protein: 6.0,
        carbs: 8.0,
        fat: 3.0,
        fiber: 2.0,
        sugar: 3.0,
        salt: 2.0,
        spicyLevel: 0,
        isVegan: true,
        isVegetarian: true,
        isGlutenFree: true,
        preparationTime: 5,
        popularity: 70,
        tags: ['Warm', 'Traditionell'],
      },
    }),

    // Drinks
    prisma.menuItem.create({
      data: {
        nameDE: 'Sake (warm/kalt)',
        nameEN: 'Sake (warm/cold)',
        nameRU: 'Саке (теплое/холодное)',
        descriptionDE: 'Premium japanischer Reiswein',
        descriptionEN: 'Premium Japanese rice wine',
        descriptionRU: 'Премиум японское рисовое вино',
        category: 'DRINKS',
        price: 6.90,
        thumbnailImage: 'https://images.unsplash.com/photo-1536599424071-0b215a388ba7?w=400',
        fullImage: 'https://images.unsplash.com/photo-1536599424071-0b215a388ba7?w=800',
        ingredients: ['Reis', 'Wasser'],
        allergens: [],
        calories: 134,
        protein: 0.5,
        carbs: 5.0,
        fat: 0.0,
        fiber: 0.0,
        sugar: 0.0,
        salt: 0.0,
        spicyLevel: 0,
        isVegan: true,
        isVegetarian: true,
        isGlutenFree: true,
        preparationTime: 2,
        popularity: 65,
        tags: ['Alkohol', 'Traditionell'],
      },
    }),
  ]);

  console.log(`✅ Created ${menuItems.length} menu items`);

  // Create test customer
  const testCustomer = await prisma.customer.create({
    data: {
      email: 'test@sushimeister.de',
      phone: '+491701234567',
      passwordHash: await hashPassword('test123'),
      firstName: 'Max',
      lastName: 'Mustermann',
      language: 'DE',
      loyaltyPoints: 150,
      loyaltyTier: 'SILVER',
      addresses: {
        create: {
          street: 'Kirchstraße',
          houseNumber: '10',
          postalCode: '72622',
          city: 'Nürtingen',
          isDefault: true,
        },
      },
    },
  });

  console.log('✅ Created test customer');

  // Create test courier
  const testCourier = await prisma.courier.create({
    data: {
      name: 'Hans Schmidt',
      email: 'courier@sushimeister.de',
      phone: '+491701234568',
      status: 'AVAILABLE',
    },
  });

  console.log('✅ Created test courier');

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
