'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Global Error:', error);
  }, [error]);

  return (
    <html>
      <body>
        <div className="min-h-screen bg-gradient-to-b from-red-50 to-white flex items-center justify-center px-4">
          <div className="text-center max-w-lg mx-auto">
            
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="mb-8"
            >
              <div className="text-8xl mb-4">🚨</div>
              <div className="text-6xl font-bold text-gray-300 mb-4">Error</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="mb-8"
            >
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                Kritischer Fehler
              </h1>
              <p className="text-lg text-gray-600 mb-6">
                Die Anwendung konnte nicht geladen werden. 
                Bitte versuchen Sie es erneut.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.8 }}
            >
              <button
                onClick={reset}
                className="bg-gradient-to-r from-red-500 to-red-600 text-white font-semibold px-8 py-4 rounded-full hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
              >
                Anwendung neu laden
              </button>
            </motion.div>
          </div>
        </div>
      </body>
    </html>
  );
}
