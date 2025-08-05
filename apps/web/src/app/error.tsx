'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { RefreshCw, Home, AlertTriangle } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-50 to-white flex items-center justify-center px-4">
      <div className="text-center max-w-2xl mx-auto">
        
        {/* Error Animation */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="mb-8"
        >
          <motion.div
            animate={{ 
              rotate: [0, -10, 10, -10, 0],
              scale: [1, 1.1, 1]
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              repeatDelay: 3
            }}
            className="text-8xl mb-4"
          >
            <AlertTriangle className="w-24 h-24 text-red-500 mx-auto" />
          </motion.div>
          
          <div className="text-6xl font-bold text-gray-300 mb-4">Oops!</div>
        </motion.div>

        {/* Error Message */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Etwas ist schief gelaufen
          </h1>
          <p className="text-lg text-gray-600 mb-6">
            Entschuldigung! Es gab einen unerwarteten Fehler. 
            Keine Sorge - unser Team wurde benachrichtigt.
          </p>
          
          {/* Error Details (only in development) */}
          {process.env.NODE_ENV === 'development' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 text-left">
              <p className="text-sm text-red-800 font-mono">
                <strong>Error:</strong> {error.message}
              </p>
              {error.digest && (
                <p className="text-sm text-red-600 mt-2">
                  <strong>Digest:</strong> {error.digest}
                </p>
              )}
            </div>
          )}
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center"
        >
          <button
            onClick={reset}
            className="flex items-center gap-2 bg-gradient-to-r from-red-500 to-red-600 text-white font-semibold px-8 py-4 rounded-full hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
          >
            <RefreshCw className="w-5 h-5" />
            Erneut versuchen
          </button>
          
          <Link
            href="/"
            className="flex items-center gap-2 border-2 border-red-500 text-red-500 font-semibold px-8 py-4 rounded-full hover:bg-red-50 transition-all duration-300"
          >
            <Home className="w-5 h-5" />
            Zur Startseite
          </Link>
        </motion.div>

        {/* Helpful Message */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.8 }}
          className="mt-12 bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
        >
          <div className="text-2xl mb-2">🍣</div>
          <p className="text-gray-600 text-sm">
            Während wir das Problem beheben, können Sie gerne unsere 
            <Link href="/menu" className="text-red-600 hover:text-red-700 font-medium mx-1 underline">
              Speisekarte
            </Link>
            durchstöbern oder uns 
            <Link href="/contact" className="text-red-600 hover:text-red-700 font-medium mx-1 underline">
              kontaktieren
            </Link>.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
