'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { MenuItemCard } from './MenuItemCard';
import { MenuFilters } from './MenuFilters';
import { MenuSearch } from './MenuSearch';
import { MenuItem, MenuCategory, Allergen } from '@/types';
import { Loader2 } from 'lucide-react';
import { fetchMenuItems } from '@/lib/api/menu';

export const MenuGrid = () => {
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAllergens, setSelectedAllergens] = useState<Allergen[]>([]);
  const [dietaryFilters, setDietaryFilters] = useState({
    vegan: false,
    vegetarian: false,
    glutenFree: false,
  });
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100]);

  const { data: menuItems, isLoading, error } = useQuery({
    queryKey: ['menuItems'],
    queryFn: fetchMenuItems,
  });

  const filteredItems = useMemo(() => {
    if (!menuItems) return [];

    return menuItems.filter((item) => {
      // Category filter
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }

      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesName = 
          item.name.de.toLowerCase().includes(query) ||
          item.name.en.toLowerCase().includes(query) ||
          (item.name.ru && item.name.ru.toLowerCase().includes(query));
        const matchesDescription = 
          item.description.de.toLowerCase().includes(query) ||
          item.description.en.toLowerCase().includes(query);
        
        if (!matchesName && !matchesDescription) {
          return false;
        }
      }

      // Allergen filter
      if (selectedAllergens.length > 0) {
        const hasAllergen = selectedAllergens.some(allergen => 
          item.allergens.includes(allergen)
        );
        if (hasAllergen) {
          return false;
        }
      }

      // Dietary filters
      if (dietaryFilters.vegan && !item.isVegan) return false;
      if (dietaryFilters.vegetarian && !item.isVegetarian) return false;
      if (dietaryFilters.glutenFree && !item.isGlutenFree) return false;

      // Price filter
      if (item.price < priceRange[0] || item.price > priceRange[1]) {
        return false;
      }

      return true;
    });
  }, [
    menuItems,
    selectedCategory,
    searchQuery,
    selectedAllergens,
    dietaryFilters,
    priceRange,
  ]);

  const sortedItems = useMemo(() => {
    return [...filteredItems].sort((a, b) => b.popularity - a.popularity);
  }, [filteredItems]);

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Fehler beim Laden der Speisekarte</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-12">
        <motion.h1
          className="text-4xl md:text-5xl font-bold mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Unsere <span className="gradient-text">Speisekarte</span>
        </motion.h1>
        <motion.p
          className="text-lg text-gray-600 max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          Entdecken Sie authentische japanische Küche, 
          frisch zubereitet von unseren Sushi-Meistern
        </motion.p>
      </div>

      {/* Search and Filters */}
      <div className="mb-8 space-y-4">
        <MenuSearch value={searchQuery} onChange={setSearchQuery} />
        <MenuFilters
          selectedCategory={selectedCategory}
          onCategoryChange={(category) => setSelectedCategory(category as 'all' | MenuCategory)}
          selectedAllergens={selectedAllergens}
          onAllergensChange={(allergens) => setSelectedAllergens(allergens as Allergen[])}
          selectedDietary={Object.keys(dietaryFilters).filter(key => dietaryFilters[key as keyof typeof dietaryFilters])}
          onDietaryChange={(dietary) => {
            const newFilters = { vegan: false, vegetarian: false, glutenFree: false };
            dietary.forEach(d => {
              if (d in newFilters) newFilters[d as keyof typeof newFilters] = true;
            });
            setDietaryFilters(newFilters);
          }}
          priceRange={priceRange}
          onPriceRangeChange={(range) => setPriceRange(range as [number, number])}
        />
      </div>

      {/* Results count */}
      <div className="mb-6 text-sm text-gray-600">
        {sortedItems.length} Gerichte gefunden
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
        </div>
      )}

      {/* Menu Grid */}
      <AnimatePresence mode="popLayout">
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          layout
        >
          {sortedItems.map((item, index) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ 
                duration: 0.3,
                delay: index * 0.05,
                layout: { duration: 0.3 }
              }}
            >
              <MenuItemCard item={item} />
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>

      {/* Empty state */}
      {!isLoading && sortedItems.length === 0 && (
        <motion.div
          className="text-center py-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <p className="text-gray-500 text-lg">
            Keine Gerichte gefunden. Versuchen Sie, Ihre Filter anzupassen.
          </p>
        </motion.div>
      )}
    </div>
  );
};
