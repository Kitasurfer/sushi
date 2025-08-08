'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { Menu, X, ShoppingCart, User, Phone, Star, Home } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useCart } from '@/store/useCart';

const navigationItems = [
  { href: '/', label: 'Home', icon: null },
  { href: '/menu', label: 'Speisekarte', icon: null },
  { href: '/cart', label: 'Warenkorb', icon: ShoppingCart },
  { href: '/account', label: 'Mein Konto', icon: User },
  { href: '/contact', label: 'Kontakt', icon: Phone },
];

export const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showHomeButton, setShowHomeButton] = useState(false);
  const pathname = usePathname();
  const { items } = useCart();
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  const toggleMenu = () => setIsOpen(!isOpen);

  useEffect(() => {
    setShowHomeButton(pathname !== '/');
  }, [pathname]);

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="hidden lg:block fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-all duration-300 shadow-lg group-hover:shadow-orange-200">
                <span className="text-white font-bold text-xl">🍣</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 group-hover:text-orange-600 transition-colors">
                  Sushi Meister
                </h1>
                <p className="text-xs text-gray-500 group-hover:text-orange-500 transition-colors">Nürtingen</p>
              </div>
            </Link>

            {/* Navigation Links */}
            <div className="flex items-center gap-8">
              {navigationItems.slice(0, -1).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-gray-700 hover:text-orange-600 font-medium transition-colors relative group"
                >
                  {item.label}
                  <div className="absolute -bottom-1 left-0 w-0 h-0.5 bg-orange-500 group-hover:w-full transition-all duration-300" />
                </Link>
              ))}
              
              {/* Contact Button */}
              <Link
                href="/contact"
                className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-2 rounded-full font-semibold hover:scale-105 transition-transform"
              >
                <Phone className="w-4 h-4" />
                Kontakt
              </Link>

              {/* Cart */}
              <Link
                href="/cart"
                className="relative p-2 text-gray-700 hover:text-orange-600 transition-colors"
              >
                <ShoppingCart className="w-6 h-6" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation */}
      <nav className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            {/* Mobile Logo */}
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">🍣</span>
              </div>
              <span className="text-lg font-bold text-gray-900">Sushi Meister</span>
            </Link>

            <div className="flex items-center gap-3">
              {/* Mobile Cart */}
              <Link href="/cart" className="relative p-2">
                <ShoppingCart className="w-6 h-6 text-gray-700" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </Link>

              {/* Hamburger Button */}
              <button
                onClick={toggleMenu}
                className="p-2 text-gray-700 hover:text-orange-600 transition-colors"
                aria-label="Toggle menu"
              >
                {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Overlay */}
        <AnimatePresence>
          {isOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                className="fixed inset-0 bg-black/20 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={toggleMenu}
              />

              {/* Menu Panel */}
              <motion.div
                className="fixed top-16 right-4 left-4 bg-white rounded-3xl shadow-2xl border border-gray-200 overflow-hidden"
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <div className="p-6">
                  {/* Quick Actions */}
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    <Link
                      href="/menu"
                      className="flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-red-500 text-white p-4 rounded-2xl font-semibold"
                      onClick={toggleMenu}
                    >
                      🍱 Bestellen
                    </Link>
                    <Link
                      href="/contact"
                      className="flex items-center justify-center gap-2 bg-gray-100 text-gray-700 p-4 rounded-2xl font-semibold"
                      onClick={toggleMenu}
                    >
                      <Phone className="w-5 h-5" />
                      Anrufen
                    </Link>
                  </div>

                  {/* Navigation Links */}
                  <div className="space-y-2">
                    {navigationItems.map((item, index) => (
                      <motion.div
                        key={item.href}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <Link
                          href={item.href}
                          className="flex items-center gap-3 p-4 text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-all"
                          onClick={toggleMenu}
                        >
                          {item.icon && <item.icon className="w-5 h-5" />}
                          <span className="font-medium">{item.label}</span>
                        </Link>
                      </motion.div>
                    ))}
                  </div>

                  {/* Footer Info */}
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Star className="w-4 h-4 text-yellow-500" />
                      <span>4.9 ⭐ • 25 Min Lieferung</span>
                    </div>
                    <p className="text-sm text-gray-500 mt-2">
                      Öffnungszeiten: Mo-So 11:00-22:00
                    </p>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </nav>

      {/* Spacer for fixed navigation */}
      <div className="h-16 lg:h-20" />
      
      {/* Floating Home Button */}
      <AnimatePresence>
        {showHomeButton && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="fixed bottom-6 left-6 z-40"
          >
            <Link
              href="/"
              className="w-14 h-14 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-full flex items-center justify-center shadow-2xl hover:shadow-orange-200 hover:scale-110 transition-all duration-300 group"
            >
              <Home className="w-6 h-6 group-hover:scale-110 transition-transform" />
            </Link>
            <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-3 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
              Zur Startseite
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};