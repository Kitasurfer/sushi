import axios from 'axios';
import { MenuItem } from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
apiClient.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Menu API
export const fetchMenuItems = async (): Promise<MenuItem[]> => {
  // For development, return mock data
  if (process.env.NODE_ENV === 'development') {
    return mockMenuItems;
  }
  const response = await apiClient.get('/menu');
  return response.data;
};

export const fetchMenuItem = async (id: string): Promise<MenuItem> => {
  if (process.env.NODE_ENV === 'development') {
    const item = mockMenuItems.find(item => item.id === id);
    if (!item) throw new Error('Item not found');
    return item;
  }
  const response = await apiClient.get(`/menu/${id}`);
  return response.data;
};

// Mock data for development
const mockMenuItems: MenuItem[] = [
  {
    id: '1',
    name: {
      de: 'Lachs Nigiri',
      en: 'Salmon Nigiri',
      ru: 'Нигири с лососем'
    },
    description: {
      de: 'Frischer norwegischer Lachs auf perfekt gewürztem Sushi-Reis',
      en: 'Fresh Norwegian salmon on perfectly seasoned sushi rice',
      ru: 'Свежий норвежский лосось на идеально приправленном рисе для суши'
    },
    category: 'NIGIRI',
    price: 3.50,
    images: {
      thumbnail: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400',
      full: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800'
    },
    ingredients: ['Lachs', 'Sushi-Reis', 'Wasabi'],
    allergens: ['FISH'],
    nutritionalInfo: {
      calories: 64,
      protein: 6.2,
      carbs: 8.4,
      fat: 0.9,
      fiber: 0.1,
      sugar: 0.2,
      salt: 0.1
    },
    spicyLevel: 0,
    isVegan: false,
    isVegetarian: false,
    isGlutenFree: true,
    preparationTime: 5,
    popularity: 95,
    tags: ['Bestseller', 'Chef Empfehlung'],
    isAvailable: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '2',
    name: {
      de: 'California Roll',
      en: 'California Roll',
      ru: 'Калифорния ролл'
    },
    description: {
      de: 'Inside-Out Roll mit Krabben, Avocado und Gurke, getoppt mit Sesam',
      en: 'Inside-out roll with crab, avocado and cucumber, topped with sesame',
      ru: 'Ролл наизнанку с крабом, авокадо и огурцом, посыпанный кунжутом'
    },
    category: 'URAMAKI',
    price: 8.90,
    images: {
      thumbnail: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400',
      full: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800'
    },
    ingredients: ['Surimi', 'Avocado', 'Gurke', 'Sushi-Reis', 'Nori', 'Sesam', 'Mayonnaise'],
    allergens: ['SHELLFISH', 'EGGS', 'GLUTEN'],
    nutritionalInfo: {
      calories: 255,
      protein: 9.0,
      carbs: 38.0,
      fat: 7.0,
      fiber: 3.0,
      sugar: 5.0,
      salt: 0.8
    },
    spicyLevel: 0,
    isVegan: false,
    isVegetarian: false,
    isGlutenFree: false,
    preparationTime: 10,
    popularity: 90,
    tags: ['Klassiker'],
    isAvailable: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '3',
    name: {
      de: 'Spicy Tuna Roll',
      en: 'Spicy Tuna Roll',
      ru: 'Острый ролл с тунцом'
    },
    description: {
      de: 'Würziger Thunfisch mit Frühlingszwiebeln und unserer hausgemachten Spicy Mayo',
      en: 'Spicy tuna with spring onions and our homemade spicy mayo',
      ru: 'Острый тунец с зеленым луком и домашним острым майонезом'
    },
    category: 'MAKI',
    price: 7.50,
    images: {
      thumbnail: 'https://images.unsplash.com/photo-1563612116625-3012372fccce?w=400',
      full: 'https://images.unsplash.com/photo-1563612116625-3012372fccce?w=800'
    },
    ingredients: ['Thunfisch', 'Spicy Mayo', 'Frühlingszwiebeln', 'Sushi-Reis', 'Nori'],
    allergens: ['FISH', 'EGGS'],
    nutritionalInfo: {
      calories: 184,
      protein: 11.0,
      carbs: 27.0,
      fat: 4.0,
      fiber: 1.0,
      sugar: 2.0,
      salt: 0.6
    },
    spicyLevel: 2,
    isVegan: false,
    isVegetarian: false,
    isGlutenFree: true,
    preparationTime: 8,
    popularity: 85,
    tags: ['Scharf', 'Beliebt'],
    isAvailable: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '4',
    name: {
      de: 'Avocado Maki',
      en: 'Avocado Maki',
      ru: 'Маки с авокадо'
    },
    description: {
      de: 'Cremige Avocado in knusprigem Nori gerollt - perfekt für Veganer',
      en: 'Creamy avocado rolled in crispy nori - perfect for vegans',
      ru: 'Кремовое авокадо в хрустящих водорослях нори - идеально для веганов'
    },
    category: 'MAKI',
    price: 5.50,
    images: {
      thumbnail: 'https://images.unsplash.com/photo-1582450871972-ab5ca641643d?w=400',
      full: 'https://images.unsplash.com/photo-1582450871972-ab5ca641643d?w=800'
    },
    ingredients: ['Avocado', 'Sushi-Reis', 'Nori', 'Sesam'],
    allergens: [],
    nutritionalInfo: {
      calories: 140,
      protein: 2.0,
      carbs: 19.0,
      fat: 7.0,
      fiber: 3.0,
      sugar: 1.0,
      salt: 0.1
    },
    spicyLevel: 0,
    isVegan: true,
    isVegetarian: true,
    isGlutenFree: true,
    preparationTime: 5,
    popularity: 80,
    tags: ['Vegan', 'Gesund'],
    isAvailable: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '5',
    name: {
      de: 'Dragon Roll',
      en: 'Dragon Roll',
      ru: 'Ролл Дракон'
    },
    description: {
      de: 'Garnelen-Tempura mit Avocado-Topping, das wie Drachenschuppen aussieht',
      en: 'Shrimp tempura with avocado topping arranged like dragon scales',
      ru: 'Темпура из креветок с авокадо, уложенным как чешуя дракона'
    },
    category: 'URAMAKI',
    price: 13.90,
    images: {
      thumbnail: 'https://images.unsplash.com/photo-1580822184713-fc5400e7fe10?w=400',
      full: 'https://images.unsplash.com/photo-1580822184713-fc5400e7fe10?w=800'
    },
    ingredients: ['Garnelen-Tempura', 'Avocado', 'Gurke', 'Aal-Sauce', 'Sushi-Reis', 'Nori'],
    allergens: ['SHELLFISH', 'GLUTEN', 'SOY'],
    nutritionalInfo: {
      calories: 320,
      protein: 12.0,
      carbs: 42.0,
      fat: 11.0,
      fiber: 4.0,
      sugar: 6.0,
      salt: 1.2
    },
    spicyLevel: 0,
    isVegan: false,
    isVegetarian: false,
    isGlutenFree: false,
    preparationTime: 15,
    popularity: 92,
    tags: ['Premium', 'Instagram-worthy'],
    isAvailable: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  }
];
