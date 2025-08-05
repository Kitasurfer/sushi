import { FastifyPluginAsync } from 'fastify';
import { prisma } from '../utils/prisma';
import { cache } from '../utils/redis';
import { imageUploadService } from '../services/image-upload.service';

const CACHE_TTL = 300; // 5 minutes

export const menuRoutes: FastifyPluginAsync = async (server) => {
  // Get all menu items
  server.get('/', {
    schema: {
      tags: ['menu'],
      summary: 'Get all menu items',
      querystring: {
        type: 'object',
        properties: {
          category: { type: 'string' },
          isVegan: { type: 'boolean' },
          isVegetarian: { type: 'boolean' },
          isGlutenFree: { type: 'boolean' },
          maxPrice: { type: 'number' },
          search: { type: 'string' },
        },
      },
    },
  }, async (request, reply) => {
    const query = request.query as any;
    const cacheKey = `menu:${JSON.stringify(query)}`;

    // Check cache
    const cached = await cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    // Build where clause
    const where: any = {
      isAvailable: true,
    };

    if (query.category) {
      where.category = query.category;
    }

    if (query.isVegan !== undefined) {
      where.isVegan = query.isVegan;
    }

    if (query.isVegetarian !== undefined) {
      where.isVegetarian = query.isVegetarian;
    }

    if (query.isGlutenFree !== undefined) {
      where.isGlutenFree = query.isGlutenFree;
    }

    if (query.maxPrice) {
      where.price = { lte: query.maxPrice };
    }

    if (query.search) {
      where.OR = [
        { nameDE: { contains: query.search, mode: 'insensitive' } },
        { nameEN: { contains: query.search, mode: 'insensitive' } },
        { descriptionDE: { contains: query.search, mode: 'insensitive' } },
        { descriptionEN: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const items = await prisma.menuItem.findMany({
      where,
      orderBy: [
        { popularity: 'desc' },
        { nameDE: 'asc' },
      ],
    });

    // Transform to API format
    const transformed = items.map(item => ({
      id: item.id,
      name: {
        de: item.nameDE,
        en: item.nameEN,
        ru: item.nameRU,
      },
      description: {
        de: item.descriptionDE,
        en: item.descriptionEN,
        ru: item.descriptionRU,
      },
      category: item.category,
      price: Number(item.price),
      images: {
        thumbnail: item.thumbnailImage,
        full: item.fullImage,
        ar: item.arModelUrl,
      },
      ingredients: item.ingredients,
      allergens: item.allergens,
      nutritionalInfo: {
        calories: item.calories,
        protein: item.protein,
        carbs: item.carbs,
        fat: item.fat,
        fiber: item.fiber,
        sugar: item.sugar,
        salt: item.salt,
      },
      spicyLevel: item.spicyLevel,
      isVegan: item.isVegan,
      isVegetarian: item.isVegetarian,
      isGlutenFree: item.isGlutenFree,
      preparationTime: item.preparationTime,
      popularity: item.popularity,
      tags: item.tags,
    }));

    // Cache result
    await cache.set(cacheKey, transformed, CACHE_TTL);

    return transformed;
  });

  // Get single menu item
  server.get('/:id', {
    schema: {
      tags: ['menu'],
      summary: 'Get menu item by ID',
      params: {
        type: 'object',
        properties: {
          id: { type: 'string' },
        },
        required: ['id'],
      },
    },
  }, async (request, reply) => {
    const { id } = request.params as any;
    const cacheKey = `menu:item:${id}`;

    // Check cache
    const cached = await cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    const item = await prisma.menuItem.findUnique({
      where: { id },
      include: {
        reviews: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: {
            customer: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });

    if (!item) {
      return reply.status(404).send({
        error: 'Item not found',
      });
    }

    // Transform to API format
    const transformed = {
      id: item.id,
      name: {
        de: item.nameDE,
        en: item.nameEN,
        ru: item.nameRU,
      },
      description: {
        de: item.descriptionDE,
        en: item.descriptionEN,
        ru: item.descriptionRU,
      },
      category: item.category,
      price: Number(item.price),
      images: {
        thumbnail: item.thumbnailImage,
        full: item.fullImage,
        ar: item.arModelUrl,
      },
      ingredients: item.ingredients,
      allergens: item.allergens,
      nutritionalInfo: {
        calories: item.calories,
        protein: item.protein,
        carbs: item.carbs,
        fat: item.fat,
        fiber: item.fiber,
        sugar: item.sugar,
        salt: item.salt,
      },
      spicyLevel: item.spicyLevel,
      isVegan: item.isVegan,
      isVegetarian: item.isVegetarian,
      isGlutenFree: item.isGlutenFree,
      preparationTime: item.preparationTime,
      popularity: item.popularity,
      tags: item.tags,
      reviews: item.reviews.map(review => ({
        id: review.id,
        rating: review.rating,
        comment: review.comment,
        customerName: `${review.customer.firstName} ${review.customer.lastName[0]}.`,
        createdAt: review.createdAt,
      })),
    };

    // Cache result
    await cache.set(cacheKey, transformed, CACHE_TTL);

    return transformed;
  });

  // Get popular items
  server.get('/popular', {
    schema: {
      tags: ['menu'],
      summary: 'Get popular menu items',
      querystring: {
        type: 'object',
        properties: {
          limit: { 
            type: 'number',
            minimum: 1,
            maximum: 20,
            default: 10
          },
        },
      },
    },
  }, async (request, reply) => {
    const { limit } = request.query as any;
    const cacheKey = `menu:popular:${limit}`;

    // Check cache
    const cached = await cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    const items = await prisma.menuItem.findMany({
      where: { isAvailable: true },
      orderBy: { popularity: 'desc' },
      take: limit,
    });

    // Transform to API format (same as above)
    const transformed = items.map(item => ({
      id: item.id,
      name: {
        de: item.nameDE,
        en: item.nameEN,
        ru: item.nameRU,
      },
      description: {
        de: item.descriptionDE,
        en: item.descriptionEN,
        ru: item.descriptionRU,
      },
      category: item.category,
      price: Number(item.price),
      images: {
        thumbnail: item.thumbnailImage,
        full: item.fullImage,
      },
      tags: item.tags,
    }));

    // Cache result
    await cache.set(cacheKey, transformed, CACHE_TTL);

    return transformed;
  });

  // Get recommendations (AI-powered in future)
  server.get('/recommendations', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['menu'],
      summary: 'Get personalized recommendations',
    },
  }, async (request, reply) => {
    const { id: customerId } = request.user as any;
    const { id: menuItemId } = request.params as any;

    // Check if already favorited
    const existing = await prisma.favoriteItem.findUnique({
      where: {
        customerId_menuItemId: {
          customerId,
          menuItemId,
        },
      },
    });

    if (existing) {
      // Remove favorite
      await prisma.favoriteItem.delete({
        where: { id: existing.id },
      });
      return { favorited: false };
    } else {
      // Add favorite
      await prisma.favoriteItem.create({
        data: {
          customerId,
          menuItemId,
        },
      });
      return { favorited: true };
    }
  });

  // Add review
  server.post('/:id/reviews', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['menu'],
      summary: 'Add review for menu item',
      params: {
        type: 'object',
        properties: {
          id: { type: 'string' },
        },
        required: ['id'],
      },
      body: {
        type: 'object',
        properties: {
          rating: { 
            type: 'number',
            minimum: 1,
            maximum: 5
          },
          comment: { type: 'string' },
        },
        required: ['rating'],
      },
    },
  }, async (request, reply) => {
    const { id: menuItemId } = request.params as any;
    const { id: customerId } = request.user as any;
    const { rating, comment } = request.body as any;

    // Check if customer has ordered this item
    const hasOrdered = await prisma.orderItem.findFirst({
      where: {
        menuItemId,
        order: {
          customerId,
          status: 'DELIVERED',
        },
      },
    });

    if (!hasOrdered) {
      return reply.status(403).send({
        error: 'You can only review items you have ordered',
      });
    }

    // Check if already reviewed
    const existingReview = await prisma.review.findFirst({
      where: {
        customerId,
        menuItemId,
      },
    });

    if (existingReview) {
      return reply.status(409).send({
        error: 'You have already reviewed this item',
      });
    }

    // Create review
    const review = await prisma.review.create({
      data: {
        customerId,
        menuItemId,
        rating,
        comment,
      },
      include: {
        customer: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Update item popularity based on ratings
    const avgRating = await prisma.review.aggregate({
      where: { menuItemId },
      _avg: { rating: true },
    });

    if (avgRating._avg.rating) {
      await prisma.menuItem.update({
        where: { id: menuItemId },
        data: {
          popularity: Math.round(avgRating._avg.rating * 20), // Convert 1-5 to 0-100
        },
      });
    }

    // Invalidate cache
    await cache.invalidatePattern(`menu:*`);

    return {
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      customerName: `${review.customer.firstName} ${review.customer.lastName[0]}.`,
      createdAt: review.createdAt,
    };
  });

  // Upload menu item image (admin only)
  server.post('/:id/image', {
    preHandler: [server.authenticate, server.adminOnly],
    schema: {
      tags: ['menu', 'admin'],
      summary: 'Upload image for menu item',
      params: {
        type: 'object',
        properties: {
          id: { type: 'string' },
        },
        required: ['id'],
      },
    },
  }, async (request, reply) => {
    const { id } = request.params as any;
    
    // Check if menu item exists
    const menuItem = await prisma.menuItem.findUnique({
      where: { id },
    });

    if (!menuItem) {
      return reply.status(404).send({
        error: 'Menu item not found',
      });
    }

    // Get uploaded file
    const data = await request.file();
    if (!data) {
      return reply.status(400).send({
        error: 'No file uploaded',
      });
    }

    const buffer = await data.toBuffer();
    const { mimetype, filename } = data;

    // Validate file type
    if (!mimetype.startsWith('image/')) {
      return reply.status(400).send({
        error: 'Only image files are allowed',
      });
    }

    try {
      // Delete old images if they exist
      if (menuItem.fullImage) {
        await imageUploadService.deleteImage(menuItem.fullImage);
      }

      // Upload new images
      const imageUrls = await imageUploadService.uploadImage({
        buffer,
        mimetype,
        originalname: filename,
        folder: `menu-items/${menuItem.category}`,
      });

      // Update menu item with new image URLs
      const updated = await prisma.menuItem.update({
        where: { id },
        data: {
          thumbnailImage: imageUrls.find(url => url.includes('-thumb')),
          fullImage: imageUrls.find(url => url.includes('-original')),
        },
      });

      // Invalidate cache
      await cache.invalidatePattern(`menu:*`);

      return {
        success: true,
        images: {
          thumbnail: updated.thumbnailImage,
          full: updated.fullImage,
        },
      };
    } catch (error) {
      server.log.error(error);
      return reply.status(500).send({
        error: 'Failed to upload image',
      });
    }
  });
};
