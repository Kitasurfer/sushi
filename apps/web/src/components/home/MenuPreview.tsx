'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { Star, Plus, Heart, ChefHat, Clock, Zap } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

const menuCategories = [
  { id: 'popular', name: 'Beliebt', icon: Zap },
  { id: 'sushi', name: 'Sushi', icon: ChefHat },
  { id: 'maki', name: 'Maki', icon: null },
  { id: 'special', name: 'Spezialitäten', icon: Star },
];

const menuItems = [
  {
    id: 1,
    name: 'Sake Nigiri',
    description: 'Frischer Lachs auf perfekt gewürztem Sushi-Reis',
    price: 4.50,
    image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400&h=300&fit=crop',
    fallbackEmoji: '🍣',
    rating: 4.9,
    reviews: 234,
    category: 'sushi',
    badges: ['Beliebt', 'Frisch'],
    preparationTime: '5 min',
    isVegetarian: false,
    isSpicy: false,
  },
  {
    id: 2,
    name: 'California Roll',
    description: 'Avocado, Gurke, Krebsfleisch in Sesam und Tobiko',
    price: 8.90,
    image: 'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=400&h=300&fit=crop',
    fallbackEmoji: '🍱',
    rating: 4.7,
    reviews: 189,
    category: 'maki',
    badges: ['Klassiker'],
    preparationTime: '8 min',
    isVegetarian: false,
    isSpicy: false,
  },
  {
    id: 3,
    name: 'Spicy Tuna Roll',
    description: 'Würziger Thunfisch mit scharfer Mayo und Chili',
    price: 9.50,
    image: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=400&h=300&fit=crop',
    fallbackEmoji: '🌶️',
    rating: 4.8,
    reviews: 156,
    category: 'special',
    badges: ['Scharf', 'Beliebt'],
    preparationTime: '10 min',
    isVegetarian: false,
    isSpicy: true,
  },
  {
    id: 4,
    name: 'Veggie Deluxe',
    description: 'Avocado, Gurke, Karotten, Paprika mit Sesam',
    price: 7.20,
    image: 'https://images.unsplash.com/photo-1553621042-f6e147245754?w=400&h=300&fit=crop',
    fallbackEmoji: '🥒',
    rating: 4.6,
    reviews: 98,
    category: 'sushi',
    badges: ['Vegetarisch', 'Gesund'],
    preparationTime: '6 min',
    isVegetarian: true,
    isSpicy: false,
  },
  {
    id: 5,
    name: 'Dragon Roll',
    description: 'Garnelen tempura, Avocado, unagi mit spezial Sauce',
    price: 12.90,
    image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400&h=300&fit=crop',
    fallbackEmoji: '🐉',
    rating: 4.9,
    reviews: 312,
    category: 'special',
    badges: ['Premium', 'Meister-Wahl'],
    preparationTime: '15 min',
    isVegetarian: false,
    isSpicy: false,
  },
  {
    id: 6,
    name: 'Miso Soup',
    description: 'Traditionelle japanische Suppe mit Tofu und Wakame',
    price: 3.50,
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400&h=300&fit=crop',
    fallbackEmoji: '🍜',
    rating: 4.5,
    reviews: 87,
    category: 'popular',
    badges: ['Warm', 'Traditionell'],
    preparationTime: '3 min',
    isVegetarian: true,
    isSpicy: false,
  },
];

export const MenuPreview = () => {
  const [activeCategory, setActiveCategory] = useState('popular');
  const [favorites, setFavorites] = useState<number[]>([]);
  const [imageErrors, setImageErrors] = useState<Record<number, boolean>>({});

  const filteredItems = activeCategory === 'popular' 
    ? menuItems.filter(item => item.badges.includes('Beliebt')).slice(0, 4)
    : menuItems.filter(item => item.category === activeCategory).slice(0, 4);

  const toggleFavorite = (itemId: number) => {
    setFavorites(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleImageError = (itemId: number) => {
    setImageErrors(prev => ({ ...prev, [itemId]: true }));
  };

  return (
    <section className="py-20 bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <motion.h2
            className="text-4xl lg:text-5xl font-bold mb-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            viewport={{ once: true }}
          >
            Unsere{' '}
            <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
              Speisekarte
            </span>
          </motion.h2>
          <motion.p
            className="text-xl text-gray-600 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
          >
            Entdecken Sie authentische japanische Küche – von klassischen Nigiri bis zu innovativen Specialty Rolls
          </motion.p>
        </motion.div>

        {/* Category Filter */}
        <motion.div
          className="flex flex-wrap justify-center gap-4 mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          viewport={{ once: true }}
        >
          {menuCategories.map((category, index) => (
            <motion.button
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all duration-300 ${
                activeCategory === category.id
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg'
                  : 'bg-white text-gray-700 border border-gray-200 hover:border-orange-300 hover:text-orange-600'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 * index }}
              viewport={{ once: true }}
            >
              {category.icon && <category.icon className="w-5 h-5" />}
              {category.name}
            </motion.button>
          ))}
        </motion.div>

        {/* Menu Items Grid */}
        <motion.div
          className="grid md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-8"
          layout
        >
          {filteredItems.map((item, index) => (
            <motion.div
              key={item.id}
              className="group bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -8 }}
              layout
            >
              {/* Image Section */}
              <div className="relative h-48 bg-gradient-to-br from-orange-100 to-red-100 overflow-hidden">
                {!imageErrors[item.id] ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-300"
                    onError={() => handleImageError(item.id)}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <motion.div 
                      className="text-6xl group-hover:scale-110 transition-transform duration-300"
                      whileHover={{ rotate: 5 }}
                    >
                      {item.fallbackEmoji}
                    </motion.div>
                  </div>
                )}
                
                {/* Badges */}
                <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                  {item.badges.slice(0, 2).map((badge, badgeIndex) => (
                    <span
                      key={badgeIndex}
                      className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        badge === 'Beliebt' ? 'bg-red-500 text-white' :
                        badge === 'Vegetarisch' ? 'bg-green-500 text-white' :
                        badge === 'Scharf' ? 'bg-orange-500 text-white' :
                        badge === 'Premium' ? 'bg-purple-500 text-white' :
                        'bg-gray-500 text-white'
                      }`}
                    >
                      {badge}
                    </span>
                  ))}
                </div>

                {/* Favorite Button */}
                <motion.button
                  onClick={() => toggleFavorite(item.id)}
                  className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                    favorites.includes(item.id)
                      ? 'bg-red-500 text-white'
                      : 'bg-white/80 text-gray-600 hover:bg-red-500 hover:text-white'
                  }`}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Heart className={`w-4 h-4 ${favorites.includes(item.id) ? 'fill-current' : ''}`} />
                </motion.button>
              </div>

              {/* Content */}
              <div className="p-6">
                {/* Rating & Time */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    <span className="text-sm font-semibold text-gray-900">{item.rating}</span>
                    <span className="text-sm text-gray-500">({item.reviews})</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-gray-500">
                    <Clock className="w-4 h-4" />
                    {item.preparationTime}
                  </div>
                </div>

                {/* Title & Description */}
                <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-orange-600 transition-colors">
                  {item.name}
                </h3>
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                  {item.description}
                </p>

                {/* Price & Add Button */}
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold text-orange-600">
                    €{item.price.toFixed(2)}
                  </div>
                  <motion.button
                    className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <Plus className="w-5 h-5" />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* View Full Menu CTA */}
        <motion.div
          className="text-center mt-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          viewport={{ once: true }}
        >
          <Link
            href="/menu"
            className="inline-flex items-center gap-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold py-4 px-8 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
          >
            Vollständige Speisekarte ansehen
            <motion.div
              animate={{ x: [0, 5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              →
            </motion.div>
          </Link>
          <p className="text-gray-500 mt-4">
            Über 100 verschiedene Sushi-Variationen und japanische Spezialitäten
          </p>
        </motion.div>
      </div>
    </section>
  );
};