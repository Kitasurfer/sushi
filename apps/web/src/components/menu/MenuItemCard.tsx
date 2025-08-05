'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { MenuItem } from '@/types';
import { Plus, Info, Flame, Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MenuItemModal } from './MenuItemModal';
import { useCart } from '@/store/useCart';
import { formatPrice } from '@/lib/utils';

interface MenuItemCardProps {
  item: MenuItem;
}

export const MenuItemCard: React.FC<MenuItemCardProps> = ({ item }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const { addItem } = useCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addItem({
      id: item.id,
      name: item.name.de,
      price: item.price,
      image: item.images.thumbnail,
      category: item.category
    });
  };

  const spicyIcons = ['', '🌶️', '🌶️🌶️', '🌶️🌶️🌶️'];

  return (
    <>
      <motion.div
        className="bg-white rounded-lg shadow-sm overflow-hidden cursor-pointer hover:shadow-lg transition-all duration-300"
        whileHover={{ y: -2 }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => setIsModalOpen(true)}
      >
        {/* Image */}
        <div className="relative h-48 bg-gray-100 overflow-hidden">
          <div className="w-full h-full bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center">
            <span className="text-4xl">🍣</span>
          </div>
          
          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1">
            {item.isVegan && (
              <Badge className="bg-green-500 text-white text-xs">
                <Leaf className="w-3 h-3 mr-1" />
                Vegan
              </Badge>
            )}
            {item.spicyLevel > 0 && (
              <Badge className="bg-red-500 text-white text-xs">
                <Flame className="w-3 h-3 mr-1" />
                {spicyIcons[item.spicyLevel]}
              </Badge>
            )}
          </div>

          {/* Quick add button on hover */}
          <motion.div
            className="absolute bottom-3 right-3"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ 
              opacity: isHovered ? 1 : 0, 
              scale: isHovered ? 1 : 0.8 
            }}
            transition={{ duration: 0.2 }}
          >
            <Button
              size="sm"
              onClick={handleAddToCart}
              className="bg-orange-500 hover:bg-orange-600 text-white rounded-full w-8 h-8 p-0"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </motion.div>
        </div>

        {/* Content */}
        <div className="p-4">
          <div className="flex items-start justify-between mb-2">
            <h3 className="font-semibold text-lg leading-tight">{item.name.de}</h3>
            <div className="flex items-center ml-2">
              <span className="text-sm text-gray-500">4.8</span>
              <span className="text-yellow-400 ml-1">★</span>
            </div>
          </div>

          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
            {item.description.de}
          </p>

          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center text-sm text-gray-500">
              <span>{item.preparationTime} Min</span>
              <span className="mx-2">•</span>
              <span>{item.nutritionalInfo.calories} kcal</span>
            </div>
            <Badge variant="outline" className="text-xs">
              {item.category}
            </Badge>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xl font-bold text-orange-600">
              {formatPrice(item.price)}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                setIsModalOpen(true);
              }}
              className="text-orange-600 border-orange-200 hover:bg-orange-50"
            >
              <Info className="w-4 h-4 mr-1" />
              Details
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Item Detail Modal */}
      <MenuItemModal
        item={item}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
};
