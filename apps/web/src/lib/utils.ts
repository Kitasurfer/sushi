import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(price: number): string {
  return `€${price.toFixed(2)}`;
}

export function getAllergenIcon(allergen: string): string {
  const allergenIcons: Record<string, string> = {
    'GLUTEN': '🌾',
    'DAIRY': '🥛',
    'EGGS': '🥚',
    'FISH': '🐟',
    'SHELLFISH': '🦐',
    'NUTS': '🥜',
    'PEANUTS': '🥜',
    'SOY': '🫘',
    'SESAME': '🌰',
    'MUSTARD': '🌿',
    'CELERY': '🥬',
    'SULFITES': '🧪',
    'LUPINS': '🌱',
    'MOLLUSKS': '🐚'
  };
  
  return allergenIcons[allergen] || '⚠️';
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('de-DE', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function calculateDeliveryTime(estimatedMinutes: number): string {
  const now = new Date();
  const deliveryTime = new Date(now.getTime() + estimatedMinutes * 60 * 1000);
  return deliveryTime.toLocaleTimeString('de-DE', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function generateOrderId(): string {
  return 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase();
}
