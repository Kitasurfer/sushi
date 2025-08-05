import { logger } from './logger';

// Nürtingen and surrounding area postal codes
const DELIVERY_ZONES = {
  local: {
    postalCodes: ['72622', '72629'], // Nürtingen
    maxDistance: 5, // km
    fee: 2.5,
    minOrder: 15,
  },
  extended: {
    postalCodes: [
      '72631', '72636', '72639', // Wolfschlugen, Frickenhausen, Neuffen
      '72644', '72649', '72654', // Oberboihingen, Wendlingen, Neckartenzlingen
    ],
    maxDistance: 10,
    fee: 4.5,
    minOrder: 20,
  },
  far: {
    postalCodes: [
      '72660', '72663', '72664', // Beuren, Großbettlingen, Kohlberg
      '72666', '72667', '72669', // Neckartailfingen, Schlaitdorf, Unterensingen
    ],
    maxDistance: 15,
    fee: 6.5,
    minOrder: 25,
  },
};

export async function validateDeliveryAddress(
  street: string,
  houseNumber: string,
  postalCode: string,
  city: string
): Promise<{ isValid: boolean; reason?: string; zone?: string }> {
  // Check if postal code is in delivery area
  let zone: string | null = null;
  
  for (const [zoneName, zoneData] of Object.entries(DELIVERY_ZONES)) {
    if (zoneData.postalCodes.includes(postalCode)) {
      zone = zoneName;
      break;
    }
  }

  if (!zone) {
    return {
      isValid: false,
      reason: 'Address is outside delivery area',
    };
  }

  // In production, would validate with actual geocoding service
  // For now, just check basic format
  if (!street || !houseNumber || !postalCode || !city) {
    return {
      isValid: false,
      reason: 'Invalid address format',
    };
  }

  return {
    isValid: true,
    zone,
  };
}

export function getDeliveryZone(postalCode: string): {
  zone: string;
  fee: number;
  minOrder: number;
} | null {
  for (const [zoneName, zoneData] of Object.entries(DELIVERY_ZONES)) {
    if (zoneData.postalCodes.includes(postalCode)) {
      return {
        zone: zoneName,
        fee: zoneData.fee,
        minOrder: zoneData.minOrder,
      };
    }
  }
  return null;
}

export async function calculateDeliveryTime(
  postalCode: string,
  orderSize: number
): Promise<number> {
  const zone = getDeliveryZone(postalCode);
  if (!zone) return 60; // Default 1 hour

  // Base time depends on zone
  let baseTime = 30; // minutes
  switch (zone.zone) {
    case 'local':
      baseTime = 25;
      break;
    case 'extended':
      baseTime = 35;
      break;
    case 'far':
      baseTime = 45;
      break;
  }

  // Add time for large orders
  if (orderSize > 10) {
    baseTime += 10;
  } else if (orderSize > 5) {
    baseTime += 5;
  }

  // Add time for peak hours (simplified)
  const hour = new Date().getHours();
  if ((hour >= 12 && hour <= 14) || (hour >= 18 && hour <= 21)) {
    baseTime += 15; // Peak lunch/dinner time
  }

  return baseTime;
}

export async function trackDelivery(
  deliveryId: string,
  lat: number,
  lng: number
): Promise<void> {
  // Store tracking point
  await prisma.trackingPoint.create({
    data: {
      deliveryId,
      lat,
      lng,
    },
  });

  // Publish update for real-time tracking
  await redis.publish(
    `delivery:${deliveryId}:location`,
    JSON.stringify({ lat, lng, timestamp: new Date() })
  );

  logger.info(`Tracking update for delivery ${deliveryId}:`, { lat, lng });
}

// Haversine formula to calculate distance between two points
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Radius of the Earth in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

// Restaurant coordinates (example for Nürtingen center)
export const RESTAURANT_LOCATION = {
  lat: 48.6252,
  lng: 9.3329,
  address: 'Kirchstraße 10, 72622 Nürtingen',
};
