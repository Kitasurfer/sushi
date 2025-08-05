'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Navigation } from '@/components/layout/Navigation';
import { Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <>
      <Navigation />
      
      <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white flex items-center justify-center px-4">
        <div className="text-center max-w-2xl mx-auto">
          
          {/* 404 Animation */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="mb-8"
          >
            <div className="text-9xl font-bold text-gray-200 mb-4">404</div>
            
            {/* Floating Sushi */}
            <div className="relative h-32 mb-8">
              {['🍣', '🍱', '🍤', '🥢'].map((emoji, index) => (
                <motion.div
                  key={index}
                  className="absolute text-4xl"
                  style={{
                    left: `${20 + index * 20}%`,
                    top: `${10 + (index % 2) * 40}%`,
                  }}
                  animate={{
                    y: [0, -20, 0],
                    rotate: [0, index % 2 === 0 ? 10 : -10, 0],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    delay: index * 0.5,
                  }}
                >
                  {emoji}
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Error Message */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="mb-8"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Seite nicht gefunden
            </h1>
            <p className="text-xl text-gray-600 mb-6">
              Entschuldigung! Die Seite, die Sie suchen, existiert nicht oder wurde verschoben.
            </p>
            <p className="text-gray-500">
              Aber keine Sorge - unser köstliches Sushi wartet trotzdem auf Sie! 🍣
            </p>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Link
              href="/"
              className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold px-8 py-4 rounded-full hover:from-orange-600 hover:to-red-600 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
            >
              <Home className="w-5 h-5" />
              Zur Startseite
            </Link>
            
            <Link
              href="/menu"
              className="flex items-center gap-2 border-2 border-orange-500 text-orange-500 font-semibold px-8 py-4 rounded-full hover:bg-orange-50 transition-all duration-300"
            >
              <Search className="w-5 h-5" />
              Speisekarte ansehen
            </Link>
          </motion.div>

          {/* Helpful Links */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.8 }}
            className="mt-12 pt-8 border-t border-gray-200"
          >
            <p className="text-gray-500 mb-4">Vielleicht suchen Sie nach:</p>
            <div className="flex flex-wrap justify-center gap-4">
              {[
                { href: '/menu', label: 'Speisekarte' },
                { href: '/contact', label: 'Kontakt' },
                { href: '/cart', label: 'Warenkorb' },
                { href: '/account', label: 'Mein Konto' },
              ].map((link, index) => (
                <motion.div
                  key={link.href}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link
                    href={link.href}
                    className="text-orange-600 hover:text-orange-700 font-medium underline decoration-2 underline-offset-4"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Fun Fact */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.8 }}
            className="mt-8 bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
          >
            <div className="text-2xl mb-2">💡</div>
            <p className="text-gray-600 text-sm">
              <strong>Wussten Sie schon?</strong> Sushi wurde ursprünglich als Konservierungsmethode 
              für Fisch entwickelt und hat sich zu einer der beliebtesten Küchen der Welt entwickelt!
            </p>
          </motion.div>
        </div>
      </div>
    </>
  );
}
