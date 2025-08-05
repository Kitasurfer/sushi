'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { MenuItem } from '@/types';
import { X, Plus, Minus, Info, Flame, Fish, Wheat } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCart } from '@/store/useCart';
import { formatPrice, getAllergenIcon } from '@/lib/utils';
import { Model3DViewer } from '@/components/3d/Model3DViewer';

interface MenuItemModalProps {
  item: MenuItem;
  isOpen: boolean;
  onClose: () => void;
}

export const MenuItemModal: React.FC<MenuItemModalProps> = ({
  item,
  isOpen,
  onClose,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('info');
  const { addItem } = useCart();

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addItem({
        id: item.id,
        name: item.name.de,
        price: item.price,
        image: item.images.thumbnail,
        category: item.category
      });
    }
    onClose();
    setQuantity(1);
  };

  const nutritionItems = [
    { label: 'Kalorien', value: `${item.nutritionalInfo.calories} kcal` },
    { label: 'Protein', value: `${item.nutritionalInfo.protein}g` },
    { label: 'Kohlenhydrate', value: `${item.nutritionalInfo.carbs}g` },
    { label: 'Fett', value: `${item.nutritionalInfo.fat}g` },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className="fixed inset-x-4 top-[50%] z-50 max-w-4xl mx-auto"
            initial={{ opacity: 0, scale: 0.9, y: '-40%' }}
            animate={{ opacity: 1, scale: 1, y: '-50%' }}
            exit={{ opacity: 0, scale: 0.9, y: '-40%' }}
            transition={{ type: 'spring', damping: 25 }}
          >
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
              <div className="grid md:grid-cols-2">
                {/* Image/3D Section */}
                <div className="relative h-64 md:h-full bg-gray-100">
                  <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsList className="absolute top-4 left-4 z-10">
                      <TabsTrigger value="info">Bild</TabsTrigger>
                      {item.arModelUrl && (
                        <TabsTrigger value="3d">3D</TabsTrigger>
                      )}
                    </TabsList>

                    <TabsContent value="info" className="h-full m-0">
                      <Image
                        src={item.images.full}
                        alt={item.name.de}
                        fill
                        className="object-cover"
                      />
                    </TabsContent>

                    {item.arModelUrl && (
                      <TabsContent value="3d" className="h-full m-0">
                        <Model3DViewer modelUrl={item.arModelUrl} />
                      </TabsContent>
                    )}
                  </Tabs>

                  {/* Close button */}
                  <button
                    className="absolute top-4 right-4 p-2 bg-white/90 rounded-full"
                    onClick={onClose}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Content Section */}
                <div className="p-6 md:p-8">
                  {/* Header */}
                  <div className="mb-4">
                    <h2 className="text-2xl font-bold mb-2">{item.name.de}</h2>
                    <p className="text-gray-600">{item.description.de}</p>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 mb-6">
                    {item.isVegan && (
                      <Badge variant="outline" className="text-green-600">
                        🌱 Vegan
                      </Badge>
                    )}
                    {item.isVegetarian && (
                      <Badge variant="outline" className="text-green-600">
                        🥬 Vegetarisch
                      </Badge>
                    )}
                    {item.isGlutenFree && (
                      <Badge variant="outline" className="text-blue-600">
                        <Wheat className="w-3 h-3 mr-1" />
                        Glutenfrei
                      </Badge>
                    )}
                    {item.spicyLevel > 0 && (
                      <Badge variant="outline" className="text-red-600">
                        <Flame className="w-3 h-3 mr-1" />
                        Schärfegrad {item.spicyLevel}
                      </Badge>
                    )}
                  </div>

                  {/* Ingredients */}
                  <div className="mb-6">
                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                      <Info className="w-4 h-4" />
                      Zutaten
                    </h3>
                    <p className="text-sm text-gray-600">
                      {item.ingredients.join(', ')}
                    </p>
                  </div>

                  {/* Allergens */}
                  {item.allergens.length > 0 && (
                    <div className="mb-6">
                      <h3 className="font-semibold mb-2 text-red-600">
                        ⚠️ Allergene
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {item.allergens.map((allergen) => (
                          <Badge key={allergen} variant="destructive">
                            {getAllergenIcon(allergen)} {allergen}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Nutrition */}
                  <div className="mb-6">
                    <h3 className="font-semibold mb-2">Nährwerte (pro Portion)</h3>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {nutritionItems.map((item) => (
                        <div key={item.label} className="flex justify-between">
                          <span className="text-gray-600">{item.label}:</span>
                          <span className="font-medium">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="border-t pt-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <span className="font-semibold text-lg w-8 text-center">
                          {quantity}
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setQuantity(quantity + 1)}
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="text-2xl font-bold text-orange-600">
                        {formatPrice(item.price * quantity)}
                      </div>
                    </div>

                    <Button
                      className="w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700"
                      size="lg"
                      onClick={handleAddToCart}
                    >
                      In den Warenkorb
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
