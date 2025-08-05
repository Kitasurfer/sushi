'use client';

import { useCart } from '@/store/useCart';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Navigation } from '@/components/layout/Navigation';
import { Minus, Plus, Trash2, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';

export default function CartPage() {
  const { items, removeItem, updateQuantity, getTotalPrice, clearCart } = useCart();

  const subtotal = getTotalPrice();
  const deliveryFee = subtotal >= 30 ? 0 : 2.5;
  const total = subtotal + deliveryFee;

  if (items.length === 0) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-16"
        >
          <div className="text-6xl mb-4">🛒</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Ihr Warenkorb ist leer</h1>
          <p className="text-gray-600 mb-8">Entdecken Sie unser köstliches Sushi-Menü!</p>
          <Link href="/menu">
            <Button className="bg-orange-500 hover:bg-orange-600">
              Zum Menü
            </Button>
          </Link>
        </motion.div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Warenkorb</h1>
          <p className="text-gray-600">{items.length} Artikel in Ihrem Warenkorb</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm">
              <AnimatePresence>
                {items.map((cartItem, index) => (
                  <motion.div
                    key={cartItem.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{ delay: index * 0.05 }}
                    className="p-6 border-b border-gray-200 last:border-b-0"
                  >
                    <div className="flex items-center space-x-4">
                      {/* Image */}
                      <div className="relative w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                        <div className="w-full h-full bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center">
                          <span className="text-2xl">🍣</span>
                        </div>
                      </div>

                      {/* Details */}
                      <div className="flex-1">
                        <div className="flex justify-between mb-2">
                          <h3 className="font-semibold text-lg">{cartItem.name}</h3>
                          <button
                            onClick={() => removeItem(cartItem.id)}
                            className="text-gray-400 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="flex items-center border border-gray-300 rounded-lg">
                              <button
                                onClick={() => updateQuantity(cartItem.id, cartItem.quantity - 1)}
                                className="p-2 hover:bg-gray-50 transition-colors"
                                disabled={cartItem.quantity <= 1}
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="px-4 py-2 font-medium">{cartItem.quantity}</span>
                              <button
                                onClick={() => updateQuantity(cartItem.id, cartItem.quantity + 1)}
                                className="p-2 hover:bg-gray-50 transition-colors"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <p className="text-sm text-gray-500">
                              {formatPrice(cartItem.price)} × {cartItem.quantity}
                            </p>
                            <p className="text-lg font-bold text-orange-600">
                              {formatPrice(cartItem.price * cartItem.quantity)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-lg shadow-sm p-6 sticky top-8"
            >
              <h2 className="text-xl font-semibold mb-4">Bestellübersicht</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span>Zwischensumme</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Liefergebühr</span>
                  <span className={deliveryFee === 0 ? 'text-green-600' : ''}>
                    {deliveryFee === 0 ? 'Kostenlos' : formatPrice(deliveryFee)}
                  </span>
                </div>
                {subtotal < 30 && deliveryFee > 0 && (
                  <p className="text-sm text-gray-500">
                    Noch {formatPrice(30 - subtotal)} für kostenlosen Versand
                  </p>
                )}
                <div className="border-t pt-3">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Gesamt</span>
                    <span className="text-orange-600">{formatPrice(total)}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <Link href="/checkout" className="block">
                  <Button className="w-full bg-orange-500 hover:bg-orange-600 text-white">
                    Zur Kasse
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                
                <Link href="/menu" className="block">
                  <Button variant="outline" className="w-full">
                    Weiter einkaufen
                  </Button>
                </Link>

                <Button
                  variant="ghost"
                  onClick={clearCart}
                  className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  Warenkorb leeren
                </Button>
              </div>

              {/* Delivery Info */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h3 className="font-medium mb-2">Lieferinformationen</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Lieferzeit: 25-35 Minuten</li>
                  <li>• Kostenloser Versand ab €30</li>
                  <li>• Frisch zubereitet</li>
                </ul>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
      </div>
    </>
  );
}
