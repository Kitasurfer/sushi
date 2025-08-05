'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export interface FilterOptions {
  categories: string[];
  dietary: string[];
  spicyLevel: number;
}

interface MenuFiltersProps {
  onFiltersChange?: (filters: FilterOptions) => void;
  currentFilters?: FilterOptions;
  selectedCategory?: string;
  onCategoryChange?: (category: string) => void;
  selectedAllergens?: string[];
  onAllergensChange?: (allergens: string[]) => void;
  selectedDietary?: string[];
  onDietaryChange?: (dietary: string[]) => void;
  priceRange?: [number, number];
  onPriceRangeChange?: (range: [number, number]) => void;
}

const categories = [
  'NIGIRI',
  'MAKI', 
  'SASHIMI',
  'URAMAKI',
  'TEMAKI',
  'GUNKAN',
  'APPETIZERS',
  'SOUPS',
  'SALADS',
  'DESSERTS',
  'BEVERAGES'
];

const dietaryOptions = [
  { key: 'vegan', label: 'Vegan' },
  { key: 'vegetarian', label: 'Vegetarisch' },
  { key: 'glutenFree', label: 'Glutenfrei' }
];

export function MenuFilters({ 
  onFiltersChange, 
  currentFilters = { categories: [], dietary: [], spicyLevel: 0 },
  selectedCategory = 'all',
  onCategoryChange,
  selectedAllergens = [],
  onAllergensChange,
  selectedDietary = [],
  onDietaryChange,
  priceRange = [0, 50],
  onPriceRangeChange
}: MenuFiltersProps) {
  
  const toggleCategory = (category: string) => {
    if (onCategoryChange) {
      onCategoryChange(category);
    } else if (onFiltersChange) {
      const newCategories = currentFilters.categories.includes(category)
        ? currentFilters.categories.filter(c => c !== category)
        : [...currentFilters.categories, category];
      
      onFiltersChange({
        ...currentFilters,
        categories: newCategories
      });
    }
  };

  const toggleDietary = (dietary: string) => {
    if (onDietaryChange) {
      const newDietary = selectedDietary.includes(dietary)
        ? selectedDietary.filter(d => d !== dietary)
        : [...selectedDietary, dietary];
      onDietaryChange(newDietary);
    } else if (onFiltersChange) {
      const newDietary = currentFilters.dietary.includes(dietary)
        ? currentFilters.dietary.filter(d => d !== dietary)
        : [...currentFilters.dietary, dietary];
      
      onFiltersChange({
        ...currentFilters,
        dietary: newDietary
      });
    }
  };

  const setSpicyLevel = (level: number) => {
    if (onFiltersChange) {
      onFiltersChange({
        ...currentFilters,
        spicyLevel: level
      });
    }
  };

  const clearFilters = () => {
    if (onCategoryChange) onCategoryChange('all');
    if (onDietaryChange) onDietaryChange([]);
    if (onAllergensChange) onAllergensChange([]);
    if (onPriceRangeChange) onPriceRangeChange([0, 50]);
    if (onFiltersChange) {
      onFiltersChange({
        categories: [],
        dietary: [],
        spicyLevel: 0
      });
    }
  };

  const hasActiveFilters = currentFilters.categories.length > 0 || 
                          currentFilters.dietary.length > 0 || 
                          currentFilters.spicyLevel > 0 ||
                          selectedCategory !== 'all' ||
                          selectedDietary.length > 0 ||
                          selectedAllergens.length > 0;

  return (
    <div className="space-y-6 p-4 bg-white rounded-lg shadow-sm border">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Filter</h3>
        {hasActiveFilters && (
          <Button variant="outline" size="sm" onClick={clearFilters}>
            Zurücksetzen
          </Button>
        )}
      </div>

      {/* Categories */}
      <div>
        <h4 className="font-medium mb-3">Kategorien</h4>
        <div className="flex flex-wrap gap-2">
          <Badge
            variant={selectedCategory === 'all' ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => toggleCategory('all')}
          >
            Alle
          </Badge>
          {categories.map((category) => (
            <Badge
              key={category}
              variant={
                selectedCategory === category || currentFilters.categories.includes(category) 
                  ? "default" 
                  : "outline"
              }
              className="cursor-pointer"
              onClick={() => toggleCategory(category)}
            >
              {category}
            </Badge>
          ))}
        </div>
      </div>

      {/* Dietary Options */}
      <div>
        <h4 className="font-medium mb-3">Ernährung</h4>
        <div className="flex flex-wrap gap-2">
          {dietaryOptions.map((option) => (
            <Badge
              key={option.key}
              variant={
                selectedDietary.includes(option.key) || currentFilters.dietary.includes(option.key)
                  ? "default" 
                  : "outline"
              }
              className="cursor-pointer"
              onClick={() => toggleDietary(option.key)}
            >
              {option.label}
            </Badge>
          ))}
        </div>
      </div>

      {/* Spicy Level */}
      <div>
        <h4 className="font-medium mb-3">Schärfe</h4>
        <div className="flex gap-2">
          {[0, 1, 2, 3].map((level) => (
            <Button
              key={level}
              variant={currentFilters.spicyLevel === level ? "default" : "outline"}
              size="sm"
              onClick={() => setSpicyLevel(level)}
            >
              {level === 0 ? 'Alle' : '🌶️'.repeat(level)}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
