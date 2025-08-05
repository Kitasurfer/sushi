// Menu Types
export interface MenuItem {
  id: string;
  name: {
    de: string;
    en: string;
    ru?: string;
  };
  description: {
    de: string;
    en: string;
    ru?: string;
  };
  category: MenuCategory;
  price: number;
  images: {
    thumbnail: string;
    full: string;
    ar?: string; // AR model URL
  };
  ingredients: string[];
  allergens: Allergen[];
  nutritionalInfo: NutritionalInfo;
  spicyLevel: 0 | 1 | 2 | 3;
  isVegan?: boolean;
  isVegetarian?: boolean;
  isGlutenFree?: boolean;
  preparationTime: number; // in minutes
  popularity: number;
  tags: string[];
}

export enum MenuCategory {
  MAKI = 'maki',
  NIGIRI = 'nigiri',
  URAMAKI = 'uramaki',
  SPECIAL_ROLLS = 'special_rolls',
  SASHIMI = 'sashimi',
  SETS = 'sets',
  APPETIZERS = 'appetizers',
  SOUPS = 'soups',
  DESSERTS = 'desserts',
  DRINKS = 'drinks'
}

export enum Allergen {
  GLUTEN = 'gluten',
  SHELLFISH = 'shellfish',
  EGG = 'egg',
  FISH = 'fish',
  PEANUT = 'peanut',
  SOY = 'soy',
  MILK = 'milk',
  NUTS = 'nuts',
  CELERY = 'celery',
  MUSTARD = 'mustard',
  SESAME = 'sesame',
  SULPHITES = 'sulphites',
  LUPIN = 'lupin',
  MOLLUSCS = 'molluscs'
}

export interface NutritionalInfo {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  salt?: number;
}

// Order Types
export interface Order {
  id: string;
  customerId: string;
  items: OrderItem[];
  status: OrderStatus;
  type: OrderType;
  paymentMethod: PaymentMethod;
  deliveryAddress?: Address;
  deliveryTime?: Date;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  menuItemId: string;
  quantity: number;
  modifications?: string[];
  price: number;
}

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PREPARING = 'preparing',
  READY = 'ready',
  OUT_FOR_DELIVERY = 'out_for_delivery',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled'
}

export enum OrderType {
  DELIVERY = 'delivery',
  PICKUP = 'pickup',
  DINE_IN = 'dine_in'
}

export enum PaymentMethod {
  CASH = 'cash',
  CARD = 'card',
  PAYPAL = 'paypal',
  KLARNA = 'klarna',
  SEPA = 'sepa',
  CRYPTO = 'crypto'
}

// Customer Types
export interface Customer {
  id: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  addresses: Address[];
  preferences: CustomerPreferences;
  loyaltyPoints: number;
  loyaltyTier: LoyaltyTier;
  orderHistory: string[]; // Order IDs
  createdAt: Date;
}

export interface Address {
  id: string;
  street: string;
  houseNumber: string;
  postalCode: string;
  city: string;
  country: string;
  isDefault?: boolean;
}

export interface CustomerPreferences {
  language: 'de' | 'en' | 'ru' | 'tr';
  dietaryRestrictions: string[];
  favoriteItems: string[];
  marketingConsent: boolean;
}

export enum LoyaltyTier {
  BRONZE = 'bronze',
  SILVER = 'silver',
  GOLD = 'gold',
  PLATINUM = 'platinum'
}

// Voice Assistant Types
export interface VoiceSession {
  id: string;
  customerId?: string;
  language: string;
  startTime: Date;
  endTime?: Date;
  transcript: ConversationTurn[];
  resultingOrder?: string; // Order ID
  feedback?: number; // 1-5 rating
}

export interface ConversationTurn {
  speaker: 'user' | 'assistant';
  text: string;
  timestamp: Date;
  intent?: string;
  sentiment?: number;
}

// Delivery Types
export interface DeliveryZone {
  id: string;
  name: string;
  polygon: [number, number][]; // lat, lng coordinates
  deliveryFee: number;
  minimumOrder: number;
  estimatedTime: number; // in minutes
}

export interface Courier {
  id: string;
  name: string;
  phone: string;
  currentLocation?: {
    lat: number;
    lng: number;
  };
  status: CourierStatus;
  activeOrders: string[];
}

export enum CourierStatus {
  AVAILABLE = 'available',
  BUSY = 'busy',
  OFFLINE = 'offline'
}
