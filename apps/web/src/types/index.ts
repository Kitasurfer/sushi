export type MenuCategory = 
  | 'NIGIRI'
  | 'MAKI' 
  | 'SASHIMI'
  | 'URAMAKI'
  | 'TEMAKI'
  | 'GUNKAN'
  | 'APPETIZERS'
  | 'SOUPS'
  | 'SALADS'
  | 'DESSERTS'
  | 'BEVERAGES';

export type Allergen = 
  | 'GLUTEN'
  | 'DAIRY'
  | 'EGGS'
  | 'FISH'
  | 'SHELLFISH'
  | 'NUTS'
  | 'PEANUTS'
  | 'SOY'
  | 'SESAME'
  | 'MUSTARD'
  | 'CELERY'
  | 'SULFITES'
  | 'LUPINS'
  | 'MOLLUSKS';

export interface NutritionalInfo {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  salt?: number;
}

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
  };
  arModelUrl?: string;
  ingredients: string[];
  allergens: Allergen[];
  nutritionalInfo: NutritionalInfo;
  spicyLevel: number;
  isVegan: boolean;
  isVegetarian: boolean;
  isGlutenFree: boolean;
  preparationTime: number;
  popularity: number;
  tags: string[];
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrderStatus {
  id: string;
  status: 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'DELIVERING' | 'DELIVERED' | 'CANCELLED';
  estimatedTime?: number;
  actualTime?: number;
  courierLocation?: {
    lat: number;
    lng: number;
  };
}

export interface Order {
  id: string;
  customerId: string;
  items: Array<{
    menuItem: MenuItem;
    quantity: number;
    price: number;
  }>;
  totalAmount: number;
  status: OrderStatus['status'];
  deliveryType: 'DELIVERY' | 'PICKUP';
  deliveryAddress?: {
    street: string;
    city: string;
    zipCode: string;
    apartment?: string;
    entrance?: string;
    floor?: string;
  };
  paymentMethod: 'CARD' | 'CASH' | 'PAYPAL';
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  notes?: string;
  estimatedDeliveryTime: number;
  createdAt: string;
  updatedAt: string;
}
