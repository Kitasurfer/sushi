'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  Package, 
  CheckCircle, 
  Clock, 
  Truck,
  MapPin,
  Phone,
  ChefHat,
  Navigation,
  AlertCircle
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  specialInstructions?: string;
}

interface OrderDetails {
  id: string;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivering' | 'delivered' | 'cancelled';
  items: OrderItem[];
  total: number;
  deliveryType: 'delivery' | 'pickup';
  estimatedTime: string;
  address?: string;
  phone: string;
  customerName: string;
  createdAt: string;
  courier?: {
    name: string;
    phone: string;
    location?: {
      lat: number;
      lng: number;
    };
  };
}

export default function OrderTrackingPage() {
  const params = useParams();
  const orderId = params.orderId as string;
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate fetching order details
    const fetchOrder = async () => {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data
      setOrder({
        id: orderId,
        status: 'preparing',
        items: [
          { id: '1', name: 'Philadelphia Roll', quantity: 2, price: 12.90 },
          { id: '2', name: 'Salmon Nigiri', quantity: 6, price: 8.90 },
          { id: '3', name: 'Miso Suppe', quantity: 1, price: 3.90 }
        ],
        total: 38.60,
        deliveryType: 'delivery',
        estimatedTime: '18:45',
        address: 'Hauptstraße 123, 12345 Berlin',
        phone: '+49 123 456789',
        customerName: 'Max Mustermann',
        createdAt: new Date().toISOString()
      });
      
      setLoading(false);
    };

    fetchOrder();

    // Simulate real-time updates
    const interval = setInterval(() => {
      setOrder(prev => {
        if (!prev) return prev;
        
        // Progress through statuses
        const statuses: OrderDetails['status'][] = ['pending', 'confirmed', 'preparing', 'ready', 'delivering', 'delivered'];
        const currentIndex = statuses.indexOf(prev.status);
        if (currentIndex < statuses.length - 1) {
          return { ...prev, status: statuses[currentIndex + 1] };
        }
        return prev;
      });
    }, 10000); // Update every 10 seconds

    return () => clearInterval(interval);
  }, [orderId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold mb-2">Bestellung nicht gefunden</h2>
          <p className="text-gray-600">Bitte überprüfen Sie Ihre Bestellnummer</p>
        </div>
      </div>
    );
  }

  const getStatusIcon = (status: OrderDetails['status']) => {
    switch (status) {
      case 'pending': return Package;
      case 'confirmed': return CheckCircle;
      case 'preparing': return ChefHat;
      case 'ready': return Package;
      case 'delivering': return Truck;
      case 'delivered': return CheckCircle;
      default: return AlertCircle;
    }
  };

  const getStatusLabel = (status: OrderDetails['status']) => {
    switch (status) {
      case 'pending': return 'Ausstehend';
      case 'confirmed': return 'Bestätigt';
      case 'preparing': return 'Wird zubereitet';
      case 'ready': return 'Bereit zur Abholung';
      case 'delivering': return 'Wird geliefert';
      case 'delivered': return 'Geliefert';
      case 'cancelled': return 'Storniert';
      default: return status;
    }
  };

  const getStatusColor = (status: OrderDetails['status']) => {
    switch (status) {
      case 'pending': return 'bg-gray-500';
      case 'confirmed': return 'bg-blue-500';
      case 'preparing': return 'bg-orange-500';
      case 'ready': return 'bg-green-500';
      case 'delivering': return 'bg-purple-500';
      case 'delivered': return 'bg-green-600';
      case 'cancelled': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const StatusIcon = getStatusIcon(order.status);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold">Bestellung #{order.id}</h1>
              <p className="text-gray-600">
                Bestellt am {new Date(order.createdAt).toLocaleDateString('de-DE')} um{' '}
                {new Date(order.createdAt).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            <Badge className={`${getStatusColor(order.status)} text-white px-4 py-2`}>
              <StatusIcon className="w-4 h-4 mr-2" />
              {getStatusLabel(order.status)}
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center">
              <Clock className="w-5 h-5 text-orange-500 mr-2" />
              <div>
                <p className="text-sm text-gray-600">Geschätzte Ankunft</p>
                <p className="font-semibold">{order.estimatedTime} Uhr</p>
              </div>
            </div>
            <div className="flex items-center">
              <MapPin className="w-5 h-5 text-orange-500 mr-2" />
              <div>
                <p className="text-sm text-gray-600">Lieferadresse</p>
                <p className="font-semibold">{order.address}</p>
              </div>
            </div>
            <div className="flex items-center">
              <Phone className="w-5 h-5 text-orange-500 mr-2" />
              <div>
                <p className="text-sm text-gray-600">Kontakt</p>
                <p className="font-semibold">{order.phone}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Live Tracking Map (Placeholder) */}
        {order.status === 'delivering' && order.courier && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow-sm p-6 mb-6"
          >
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <Navigation className="w-5 h-5 mr-2 text-orange-500" />
              Live-Verfolgung
            </h2>
            <div className="bg-gray-100 rounded-lg h-64 flex items-center justify-center">
              <p className="text-gray-500">Karte wird hier angezeigt</p>
            </div>
            <div className="mt-4 p-4 bg-orange-50 rounded-lg">
              <p className="font-semibold">Ihr Fahrer: {order.courier.name}</p>
              <p className="text-sm text-gray-600">Telefon: {order.courier.phone}</p>
            </div>
          </motion.div>
        )}

        {/* Status Timeline */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-xl font-semibold mb-6">Bestellverlauf</h2>
          <div className="relative">
            {['confirmed', 'preparing', 'ready', 'delivering', 'delivered'].map((status, index) => {
              const isCompleted = ['confirmed', 'preparing', 'ready', 'delivering', 'delivered']
                .indexOf(order.status) >= index;
              const Icon = getStatusIcon(status as OrderDetails['status']);
              
              return (
                <motion.div
                  key={status}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center mb-8 last:mb-0"
                >
                  <div className={`relative z-10 flex items-center justify-center w-12 h-12 rounded-full ${
                    isCompleted ? getStatusColor(status as OrderDetails['status']) : 'bg-gray-200'
                  } text-white`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="ml-4 flex-1">
                    <p className={`font-medium ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                      {getStatusLabel(status as OrderDetails['status'])}
                    </p>
                    {isCompleted && (
                      <p className="text-sm text-gray-600">
                        {new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    )}
                  </div>
                  {index < 4 && (
                    <div className={`absolute left-6 top-12 w-0.5 h-16 ${
                      isCompleted ? 'bg-orange-500' : 'bg-gray-200'
                    }`} />
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold mb-4">Bestellte Artikel</h2>
          <div className="space-y-3">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between items-start py-3 border-b last:border-0">
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-gray-600">{item.quantity} Stück</p>
                  {item.specialInstructions && (
                    <p className="text-sm text-gray-500 italic mt-1">{item.specialInstructions}</p>
                  )}
                </div>
                <p className="font-medium">{(item.price * item.quantity).toFixed(2)}€</p>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t">
            <div className="flex justify-between text-lg font-semibold">
              <span>Gesamt</span>
              <span className="text-orange-500">{order.total.toFixed(2)}€</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex gap-4">
            <Button variant="outline" className="flex-1">
              Hilfe erhalten
            </Button>
            {order.status === 'delivered' && (
              <Button className="flex-1">
                Erneut bestellen
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}