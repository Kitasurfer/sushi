'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  Package, 
  Clock, 
  CheckCircle,
  ChevronRight,
  Calendar,
  ShoppingBag,
  AlertCircle
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface Order {
  id: string;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivering' | 'delivered' | 'cancelled';
  items: Array<{
    name: string;
    quantity: number;
  }>;
  total: number;
  createdAt: string;
  estimatedTime?: string;
}

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate fetching orders
    const fetchOrders = async () => {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data
      setOrders([
        {
          id: '123456',
          status: 'delivered',
          items: [
            { name: 'Philadelphia Roll', quantity: 2 },
            { name: 'Salmon Nigiri', quantity: 6 }
          ],
          total: 38.60,
          createdAt: new Date(Date.now() - 86400000).toISOString() // Yesterday
        },
        {
          id: '123457',
          status: 'preparing',
          items: [
            { name: 'Dragon Roll', quantity: 1 },
            { name: 'Miso Suppe', quantity: 2 }
          ],
          total: 22.50,
          createdAt: new Date().toISOString(),
          estimatedTime: '18:45'
        },
        {
          id: '123458',
          status: 'delivered',
          items: [
            { name: 'Sushi Set Deluxe', quantity: 1 }
          ],
          total: 45.90,
          createdAt: new Date(Date.now() - 604800000).toISOString() // Week ago
        }
      ]);
      
      setLoading(false);
    };

    fetchOrders();
  }, []);

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'pending': return 'bg-gray-100 text-gray-700';
      case 'confirmed': return 'bg-blue-100 text-blue-700';
      case 'preparing': return 'bg-orange-100 text-orange-700';
      case 'ready': return 'bg-green-100 text-green-700';
      case 'delivering': return 'bg-purple-100 text-purple-700';
      case 'delivered': return 'bg-green-100 text-green-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusLabel = (status: Order['status']) => {
    switch (status) {
      case 'pending': return 'Ausstehend';
      case 'confirmed': return 'Bestätigt';
      case 'preparing': return 'Wird zubereitet';
      case 'ready': return 'Bereit';
      case 'delivering': return 'Wird geliefert';
      case 'delivered': return 'Geliefert';
      case 'cancelled': return 'Storniert';
      default: return status;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Heute';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Gestern';
    } else {
      return date.toLocaleDateString('de-DE', { 
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Meine Bestellungen</h1>

        {orders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg shadow-sm p-12 text-center"
          >
            <ShoppingBag className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold mb-2">Noch keine Bestellungen</h2>
            <p className="text-gray-600 mb-6">
              Entdecken Sie unsere köstlichen Sushi-Kreationen
            </p>
            <Button onClick={() => router.push('/menu')}>
              Zur Speisekarte
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {orders.map((order, index) => {
              const isActive = ['preparing', 'ready', 'delivering'].includes(order.status);
              
              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow cursor-pointer ${
                    isActive ? 'ring-2 ring-orange-500' : ''
                  }`}
                  onClick={() => router.push(`/orders/${order.id}`)}
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold">Bestellung #{order.id}</h3>
                          <Badge className={getStatusColor(order.status)}>
                            {getStatusLabel(order.status)}
                          </Badge>
                        </div>
                        <div className="flex items-center text-sm text-gray-600 gap-4">
                          <span className="flex items-center">
                            <Calendar className="w-4 h-4 mr-1" />
                            {formatDate(order.createdAt)}
                          </span>
                          <span className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {new Date(order.createdAt).toLocaleTimeString('de-DE', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </div>

                    <div className="border-t pt-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600 mb-1">
                            {order.items.map((item, idx) => (
                              <span key={idx}>
                                {item.quantity}x {item.name}
                                {idx < order.items.length - 1 && ', '}
                              </span>
                            ))}
                          </p>
                          {order.estimatedTime && isActive && (
                            <p className="text-sm font-medium text-orange-600">
                              Geschätzte Ankunft: {order.estimatedTime} Uhr
                            </p>
                          )}
                        </div>
                        <p className="text-lg font-semibold">{order.total.toFixed(2)}€</p>
                      </div>
                    </div>

                    {isActive && (
                      <div className="mt-4 p-3 bg-orange-50 rounded-lg">
                        <p className="text-sm text-orange-800 flex items-center">
                          <AlertCircle className="w-4 h-4 mr-2" />
                          Ihre Bestellung ist unterwegs! Klicken Sie für Live-Updates.
                        </p>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 bg-white rounded-lg shadow-sm p-6"
        >
          <h2 className="text-lg font-semibold mb-4">Schnellaktionen</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button 
              variant="outline" 
              className="justify-start"
              onClick={() => router.push('/menu')}
            >
              <Package className="w-4 h-4 mr-2" />
              Neue Bestellung aufgeben
            </Button>
            <Button 
              variant="outline" 
              className="justify-start"
              onClick={() => router.push('/account')}
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Treuepunkte anzeigen
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}