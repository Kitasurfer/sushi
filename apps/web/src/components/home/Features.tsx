'use client';

import { motion } from 'framer-motion';
import { ChefHat, Clock, Star, Utensils, Heart, Award } from 'lucide-react';

const features = [
  {
    icon: ChefHat,
    title: 'Meister-Koch',
    description: 'Authentische japanische Küche von erfahrenen Sushi-Meistern zubereitet.',
    color: 'text-orange-600',
    bgColor: 'bg-orange-100',
  },
  {
    icon: Clock,
    title: 'Express-Lieferung',
    description: 'Frisches Sushi in nur 25 Minuten direkt an Ihre Haustür geliefert.',
    color: 'text-green-600', 
    bgColor: 'bg-green-100',
  },
  {
    icon: Star,
    title: 'Premium-Qualität',
    description: 'Nur die besten Zutaten und fangfrischer Fisch für höchste Qualität.',
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-100',
  },
  {
    icon: Utensils,
    title: 'Vielfältige Auswahl',
    description: 'Über 100 verschiedene Sushi-Variationen und japanische Spezialitäten.',
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
  },
  {
    icon: Heart,
    title: 'Mit Liebe gemacht',
    description: 'Jedes Sushi wird mit Hingabe und Aufmerksamkeit für Details zubereitet.',
    color: 'text-red-600',
    bgColor: 'bg-red-100',
  },
  {
    icon: Award,
    title: 'Ausgezeichnet',
    description: 'Mehrfach prämiert für beste Sushi-Qualität in Nürtingen.',
    color: 'text-purple-600',
    bgColor: 'bg-purple-100',
  },
];

export const Features = () => {
  return (
    <section className="py-20 bg-gradient-to-b from-white to-gray-50">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <motion.h2
            className="text-4xl lg:text-5xl font-bold mb-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            viewport={{ once: true }}
          >
            Warum{' '}
            <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
              Sushi Meister
            </span>
            ?
          </motion.h2>
          <motion.p
            className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
          >
            Entdecken Sie, was uns zum beliebtesten Sushi-Restaurant in Nürtingen macht.
            Qualität, Geschmack und Service auf höchstem Niveau.
          </motion.p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className="group"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -5 }}
            >
              <div className="bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 h-full">
                {/* Icon */}
                <motion.div
                  className={`w-16 h-16 ${feature.bgColor} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}
                  whileHover={{ rotate: 5 }}
                >
                  <feature.icon className={`w-8 h-8 ${feature.color}`} />
                </motion.div>

                {/* Content */}
                <h3 className="text-xl font-bold text-gray-900 mb-4 group-hover:text-orange-600 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>

                {/* Hover Effect Line */}
                <motion.div
                  className="h-1 bg-gradient-to-r from-orange-500 to-red-500 rounded-full mt-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  initial={{ width: 0 }}
                  whileHover={{ width: '100%' }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          className="text-center mt-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          viewport={{ once: true }}
        >
          <motion.div
            className="inline-block bg-gradient-to-r from-orange-100 to-red-100 rounded-2xl p-8 border-2 border-orange-200"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Bereit für ein unvergessliches Sushi-Erlebnis?
            </h3>
            <p className="text-gray-600 mb-6">
              Bestellen Sie jetzt und genießen Sie authentisches Sushi in nur 25 Minuten.
            </p>
            <motion.button
              className="bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold py-4 px-8 rounded-full shadow-lg hover:shadow-xl transition-all duration-300"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Jetzt bestellen →
            </motion.button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
