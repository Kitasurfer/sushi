'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Volume2, X, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const VoiceAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const toggleListening = () => {
    setIsListening(!isListening);
  };

  const closeAssistant = () => {
    setIsOpen(false);
    setIsListening(false);
  };

  return (
    <>
      {/* Floating Voice Button */}
      <motion.div
        className="fixed bottom-6 right-6 z-50"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 2, type: "spring", stiffness: 260, damping: 20 }}
      >
        <Button
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 rounded-full bg-orange-500 hover:bg-orange-600 text-white shadow-lg hover:shadow-xl transition-all duration-300"
          title="Voice Assistant"
        >
          <MessageCircle className="w-6 h-6" />
        </Button>
      </motion.div>

      {/* Voice Assistant Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Backdrop */}
            <motion.div
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeAssistant}
            />

            {/* Modal */}
            <motion.div
              className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md mx-auto"
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 20, stiffness: 300 }}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-100">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                    <MessageCircle className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Voice Assistant</h3>
                    <p className="text-sm text-gray-500">Hier, um zu helfen!</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={closeAssistant}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="text-center space-y-4">
                  <div className="text-gray-600 mb-6">
                    Drücken Sie den Mikrofon-Button und stellen Sie Ihre Frage zu unserem Menü!
                  </div>

                  {/* Voice Controls */}
                  <div className="flex justify-center space-x-4">
                    <Button
                      onClick={toggleListening}
                      className={`w-16 h-16 rounded-full transition-all duration-300 ${
                        isListening
                          ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                          : 'bg-orange-500 hover:bg-orange-600'
                      }`}
                    >
                      {isListening ? (
                        <MicOff className="w-6 h-6 text-white" />
                      ) : (
                        <Mic className="w-6 h-6 text-white" />
                      )}
                    </Button>

                    <Button
                      variant="outline"
                      className="w-16 h-16 rounded-full"
                      title="Play Response"
                    >
                      <Volume2 className="w-6 h-6" />
                    </Button>
                  </div>

                  {/* Status */}
                  <div className="text-sm text-gray-500">
                    {isListening ? (
                      <span className="text-red-600 font-medium">🎤 Zuhören...</span>
                    ) : (
                      <span>Bereit zum Zuhören</span>
                    )}
                  </div>

                  {/* Demo Messages */}
                  <div className="bg-gray-50 rounded-2xl p-4 mt-6">
                    <div className="text-sm text-gray-600 mb-2">Beispiel-Fragen:</div>
                    <ul className="text-sm text-gray-500 space-y-1">
                      <li>• "Was sind eure Bestseller?"</li>
                      <li>• "Habt ihr vegane Optionen?"</li>
                      <li>• "Wie lange dauert die Lieferung?"</li>
                      <li>• "Was kostet ein California Roll?"</li>
                    </ul>
                  </div>

                  {/* Demo Response */}
                  {isListening && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-orange-50 border border-orange-200 rounded-2xl p-4 mt-4"
                    >
                      <div className="text-sm text-orange-800">
                        <strong>🤖 KI-Assistent:</strong> Willkommen bei Sakura Sushi! 
                        Gerne helfe ich Ihnen bei der Auswahl. Unsere Bestseller sind 
                        der California Roll und Lachs Nigiri. Was interessiert Sie?
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 pb-6">
                <div className="text-xs text-gray-400 text-center">
                  Voice Assistant ist derzeit im Demo-Modus
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
