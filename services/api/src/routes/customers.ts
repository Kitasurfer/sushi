import { FastifyPluginAsync } from 'fastify';
import { prisma } from '../utils/prisma';
import { maskEmail, maskPhone } from '../utils/helpers';

const updateProfileSchema = z.object({
  firstName: z.string().min(2).optional(),
  lastName: z.string().min(2).optional(),
  phone: z.string().regex(/^\+49[0-9]{10,11}$/).optional(),
  language: z.enum(['DE', 'EN', 'RU', 'TR']).optional(),
  dietaryRestrictions: z.array(z.string()).optional(),
  marketingConsent: z.boolean().optional(),
});

const addressSchema = z.object({
  street: z.string().min(3),
  houseNumber: z.string().min(1),
  postalCode: z.string().regex(/^[0-9]{5}$/),
  city: z.string().min(2),
  isDefault: z.boolean().optional(),
});

export const customerRoutes: FastifyPluginAsync = async (server) => {
  // Get customer profile
  server.get('/profile', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['customers'],
      summary: 'Get customer profile',
    },
  }, async (request, reply) => {
    const { id } = request.user as any;

    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        addresses: {
          orderBy: { isDefault: 'desc' },
        },
        favoriteItems: {
          include: {
            menuItem: true,
          },
          take: 10,
        },
        _count: {
          select: {
            orders: true,
            reviews: true,
          },
        },
      },
    });

    if (!customer) {
      return reply.status(404).send({
        error: 'Customer not found',
      });
    }

    return {
      id: customer.id,
      email: customer.email,
      phone: customer.phone,
      firstName: customer.firstName,
      lastName: customer.lastName,
      language: customer.language,
      dietaryRestrictions: customer.dietaryRestrictions,
      marketingConsent: customer.marketingConsent,
      loyaltyPoints: customer.loyaltyPoints,
      loyaltyTier: customer.loyaltyTier,
      addresses: customer.addresses,
      favoriteItems: customer.favoriteItems.map(fav => ({
        id: fav.menuItem.id,
        name: {
          de: fav.menuItem.nameDE,
          en: fav.menuItem.nameEN,
        },
        price: Number(fav.menuItem.price),
        image: fav.menuItem.thumbnailImage,
      })),
      stats: {
        totalOrders: customer._count.orders,
        totalReviews: customer._count.reviews,
        memberSince: customer.createdAt,
      },
    };
  });

  // Update profile
  server.patch('/profile', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['customers'],
      summary: 'Update customer profile',
      body: updateProfileSchema,
    },
  }, async (request, reply) => {
    const { id } = request.user as any;
    const updates = request.body as z.infer<typeof updateProfileSchema>;

    const customer = await prisma.customer.update({
      where: { id },
      data: updates,
    });

    return {
      success: true,
      customer: {
        id: customer.id,
        email: customer.email,
        firstName: customer.firstName,
        lastName: customer.lastName,
        phone: customer.phone,
        language: customer.language,
      },
    };
  });

  // Get addresses
  server.get('/addresses', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['customers'],
      summary: 'Get customer addresses',
    },
  }, async (request, reply) => {
    const { id } = request.user as any;

    const addresses = await prisma.address.findMany({
      where: { customerId: id },
      orderBy: [
        { isDefault: 'desc' },
        { createdAt: 'desc' },
      ],
    });

    return addresses;
  });

  // Add address
  server.post('/addresses', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['customers'],
      summary: 'Add new address',
      body: addressSchema,
    },
  }, async (request, reply) => {
    const { id: customerId } = request.user as any;
    const data = request.body as z.infer<typeof addressSchema>;

    // If setting as default, unset other defaults
    if (data.isDefault) {
      await prisma.address.updateMany({
        where: { customerId, isDefault: true },
        data: { isDefault: false },
      });
    }

    const address = await prisma.address.create({
      data: {
        customerId,
        ...data,
        country: 'Germany',
      },
    });

    return address;
  });

  // Update address
  server.patch('/addresses/:addressId', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['customers'],
      summary: 'Update address',
      params: z.object({
        addressId: z.string(),
      }),
      body: addressSchema.partial(),
    },
  }, async (request, reply) => {
    const { id: customerId } = request.user as any;
    const { addressId } = request.params as any;
    const updates = request.body as any;

    // Verify ownership
    const address = await prisma.address.findFirst({
      where: {
        id: addressId,
        customerId,
      },
    });

    if (!address) {
      return reply.status(404).send({
        error: 'Address not found',
      });
    }

    // If setting as default, unset other defaults
    if (updates.isDefault) {
      await prisma.address.updateMany({
        where: {
          customerId,
          isDefault: true,
          id: { not: addressId },
        },
        data: { isDefault: false },
      });
    }

    const updated = await prisma.address.update({
      where: { id: addressId },
      data: updates,
    });

    return updated;
  });

  // Delete address
  server.delete('/addresses/:addressId', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['customers'],
      summary: 'Delete address',
      params: z.object({
        addressId: z.string(),
      }),
    },
  }, async (request, reply) => {
    const { id: customerId } = request.user as any;
    const { addressId } = request.params as any;

    // Verify ownership and not used in active orders
    const address = await prisma.address.findFirst({
      where: {
        id: addressId,
        customerId,
      },
      include: {
        _count: {
          select: {
            orders: {
              where: {
                status: {
                  in: ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY'],
                },
              },
            },
          },
        },
      },
    });

    if (!address) {
      return reply.status(404).send({
        error: 'Address not found',
      });
    }

    if (address._count.orders > 0) {
      return reply.status(400).send({
        error: 'Cannot delete address used in active orders',
      });
    }

    await prisma.address.delete({
      where: { id: addressId },
    });

    return { success: true };
  });

  // Get loyalty info
  server.get('/loyalty', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['customers'],
      summary: 'Get loyalty program details',
    },
  }, async (request, reply) => {
    const { id } = request.user as any;

    const customer = await prisma.customer.findUnique({
      where: { id },
      select: {
        loyaltyPoints: true,
        loyaltyTier: true,
      },
    });

    if (!customer) {
      return reply.status(404).send({
        error: 'Customer not found',
      });
    }

    const tiers = {
      BRONZE: {
        name: 'Bronze',
        minPoints: 0,
        discount: 0,
        benefits: ['Sammeln Sie Punkte bei jeder Bestellung'],
      },
      SILVER: {
        name: 'Silber',
        minPoints: 500,
        discount: 5,
        benefits: [
          '5% Rabatt auf alle Bestellungen',
          'Kostenlose Lieferung ab 25€',
          'Geburtstagsüberraschung',
        ],
      },
      GOLD: {
        name: 'Gold',
        minPoints: 2000,
        discount: 10,
        benefits: [
          '10% Rabatt auf alle Bestellungen',
          'Kostenlose Lieferung ab 20€',
          'Prioritäts-Lieferung',
          'Exklusive Angebote',
        ],
      },
      PLATINUM: {
        name: 'Platin',
        minPoints: 5000,
        discount: 15,
        benefits: [
          '15% Rabatt auf alle Bestellungen',
          'Kostenlose Lieferung immer',
          'VIP-Kundenservice',
          'Zugang zu Spezialmenüs',
          'Einladungen zu Events',
        ],
      },
    };

    const currentTier = tiers[customer.loyaltyTier];
    const nextTier = Object.entries(tiers).find(
      ([_, tier]) => tier.minPoints > customer.loyaltyPoints
    );

    return {
      points: customer.loyaltyPoints,
      tier: {
        current: {
          id: customer.loyaltyTier,
          ...currentTier,
        },
        next: nextTier
          ? {
              id: nextTier[0],
              ...nextTier[1],
              pointsNeeded: nextTier[1].minPoints - customer.loyaltyPoints,
            }
          : null,
      },
      history: [], // Could add point history tracking
    };
  });

  // Delete account
  server.delete('/account', {
    preHandler: [server.authenticate],
    schema: {
      tags: ['customers'],
      summary: 'Delete customer account',
      body: z.object({
        confirmation: z.literal('DELETE MY ACCOUNT'),
      }),
    },
  }, async (request, reply) => {
    const { id } = request.user as any;
    const { confirmation } = request.body as any;

    if (confirmation !== 'DELETE MY ACCOUNT') {
      return reply.status(400).send({
        error: 'Invalid confirmation',
      });
    }

    // Check for active orders
    const activeOrders = await prisma.order.count({
      where: {
        customerId: id,
        status: {
          in: ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY'],
        },
      },
    });

    if (activeOrders > 0) {
      return reply.status(400).send({
        error: 'Cannot delete account with active orders',
      });
    }

    // Anonymize customer data instead of hard delete
    await prisma.customer.update({
      where: { id },
      data: {
        email: `deleted_${id}@example.com`,
        phone: '+00000000000',
        firstName: 'Deleted',
        lastName: 'User',
        passwordHash: null,
        marketingConsent: false,
        // Keep order history for legal/tax reasons
      },
    });

    return {
      success: true,
      message: 'Account deleted successfully',
    };
  });
};

function getLoyaltyBenefits(tier: string) {
  const benefits = {
    BRONZE: [
      'Earn 1 point per €1 spent',
      'Birthday discount',
    ],
    SILVER: [
      'Earn 1.25 points per €1 spent',
      'Free delivery on orders over €25',
      'Birthday discount',
      'Early access to new menu items',
    ],
    GOLD: [
      'Earn 1.5 points per €1 spent',
      'Free delivery on orders over €20',
      'Birthday discount',
      'Early access to new menu items',
      '10% discount on orders over €50',
    ],
    PLATINUM: [
      'Earn 2 points per €1 spent',
      'Free delivery on all orders',
      'Birthday discount',
      'Early access to new menu items',
      '15% discount on orders over €40',
      'Personal customer support',
    ],
  };

  return benefits[tier as keyof typeof benefits] || benefits.BRONZE;
}
