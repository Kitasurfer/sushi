'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import confetti from 'canvas-confetti';
import { CheckCircle, Clock, Truck, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface OrderStep {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  current: boolean;
  icon: React.ComponentType<any>;
}

export default function OrderSuccessPage() {
  const router = useRouter();
  const [orderId] = useState('ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase());
  const [estimatedTime] = useState(35);
  
  const [steps, setSteps] = useState<OrderStep[]>([
    {
      id: 'confirmed',
      title: 'Bestellung bestätigt',
      description: 'Ihre Bestellung wurde erfolgreich aufgegeben',
      completed: true,
      current: false,
      icon: CheckCircle
    },
    {
      id: 'preparing',
      title: 'Wird zubereitet',
      description: 'Unsere Köche bereiten Ihr Sushi zu',
      completed: false,
      current: true,
      icon: Clock
    },
    {
      id: 'ready',
      title: 'Bereit für Lieferung',
      description: 'Ihr Sushi ist fertig und wird geliefert',
      completed: false,
      current: false,
      icon: Truck
    },
    {
      id: 'delivered',
      title: 'Zugestellt',
      description: 'Guten Appetit!',
      completed: false,
      current: false,
      icon: MapPin
    }
  ]);

  useEffect(() => {
    // Trigger confetti effect
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });

    // Simulate order progress
    const timer1 = setTimeout(() => {
      setSteps(prev => prev.map(step => 
        step.id === 'preparing' 
          ? { ...step, completed: true, current: false }
          : step.id === 'ready'
          ? { ...step, current: true }
          : step
      ));
    }, 10000);

    const timer2 = setTimeout(() => {
      setSteps(prev => prev.map(step => 
        step.id === 'ready' 
          ? { ...step, completed: true, current: false }
          : step.id === 'delivered'
          ? { ...step, current: true }
          : step
      ));
    }, 20000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-lg shadow-sm p-8 text-center"
        >
          {/* Success Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Bestellung erfolgreich aufgegeben!
            </h1>
            <p className="text-gray-600 mb-6">
              Vielen Dank für Ihre Bestellung. Wir haben eine Bestätigung an Ihre E-Mail gesendet.
            </p>
          </motion.div>

          {/* Order Details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gray-50 rounded-lg p-4 mb-6"
          >
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600">Bestellnummer</span>
              <span className="font-medium">{orderId}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Voraussichtliche Lieferzeit</span>
              <span className="font-medium">{estimatedTime} Minuten</span>
            </div>
          </motion.div>

          {/* Order Progress */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mb-8"
          >
            <h3 className="text-lg font-semibold mb-4">Bestellstatus</h3>
            <div className="space-y-4">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <motion.div
                    key={step.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.8 + index * 0.1 }}
                    className="relative flex items-center"
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                      step.completed 
                        ? 'bg-green-500 border-green-500 text-white' 
                        : step.current
                        ? 'bg-orange-500 border-orange-500 text-white'
                        : 'bg-white border-gray-300 text-gray-400'
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="ml-4 flex-1 text-left">
                      <p className={`font-medium ${
                        step.completed || step.current ? 'text-gray-900' : 'text-gray-400'
                      }`}>
                        {step.title}
                      </p>
                      <p className={`text-sm ${
                        step.completed || step.current ? 'text-gray-600' : 'text-gray-400'
                      }`}>
                        {step.description}
                      </p>
                    </div>
                    {index < steps.length - 1 && (
                      <div className={`absolute left-4 top-12 w-0.5 h-16 ${
                        step.completed ? 'bg-orange-500' : 'bg-gray-200'
                      }`} />
                    )}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
            className="space-y-3"
          >
            <Button
              onClick={() => router.push(`/track-order/${orderId}`)}
              className="w-full bg-orange-500 hover:bg-orange-600"
            >
              Bestellung live verfolgen
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push('/menu')}
              className="w-full"
            >
              Zurück zum Menü
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
