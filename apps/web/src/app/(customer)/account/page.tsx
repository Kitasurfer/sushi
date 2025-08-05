'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Heart, Clock, Gift, Settings, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Navigation } from '@/components/layout/Navigation';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  joinDate: string;
  loyaltyPoints: number;
  loyaltyTier: 'bronze' | 'silver' | 'gold' | 'platinum';
  totalOrders: number;
  favoriteItems: Array<{
    id: string;
    name: string;
    price: number;
    image: string;
  }>;
  recentOrders: Array<{
    id: string;
    date: string;
    total: number;
    status: string;
    items: number;
  }>;
}

// Mock data
const mockProfile: UserProfile = {
  id: '1',
  name: 'Max Mustermann',
  email: 'max.mustermann@email.com',
  phone: '+49 123 456789',
  joinDate: '2024-01-15',
  loyaltyPoints: 750,
  loyaltyTier: 'silver',
  totalOrders: 23,
  favoriteItems: [
    { id: '1', name: 'Salmon Nigiri', price: 3.50, image: '/images/salmon-nigiri.jpg' },
    { id: '2', name: 'Tuna Sashimi', price: 4.80, image: '/images/tuna-sashimi.jpg' },
    { id: '3', name: 'California Roll', price: 8.90, image: '/images/california-roll.jpg' }
  ],
  recentOrders: [
    { id: 'ORD-001', date: '2024-07-30', total: 42.50, status: 'Geliefert', items: 6 },
    { id: 'ORD-002', date: '2024-07-28', total: 28.90, status: 'Geliefert', items: 4 },
    { id: 'ORD-003', date: '2024-07-25', total: 55.20, status: 'Geliefert', items: 8 }
  ]
};

export default function AccountPage() {
  const [profile] = useState<UserProfile>(mockProfile);
  const [activeTab, setActiveTab] = useState('profile');

  const getTierName = (tier: UserProfile['loyaltyTier']) => {
    switch (tier) {
      case 'bronze': return 'Bronze';
      case 'silver': return 'Silber';
      case 'gold': return 'Gold';
      case 'platinum': return 'Platin';
    }
  };

  const getNextTierPoints = (tier: UserProfile['loyaltyTier']) => {
    switch (tier) {
      case 'bronze': return 500;
      case 'silver': return 1000;
      case 'gold': return 2000;
      case 'platinum': return null;
    }
  };

  const getTierColor = (tier: UserProfile['loyaltyTier']) => {
    switch (tier) {
      case 'bronze': return 'bg-amber-600';
      case 'silver': return 'bg-gray-400';
      case 'gold': return 'bg-yellow-500';
      case 'platinum': return 'bg-purple-600';
    }
  };

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-lg shadow-sm p-6 mb-8"
        >
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">{profile.name}</h1>
              <p className="text-gray-600">{profile.email}</p>
              <div className="flex items-center space-x-4 mt-2">
                <Badge className={`${getTierColor(profile.loyaltyTier)} text-white`}>
                  {getTierName(profile.loyaltyTier)} Mitglied
                </Badge>
                <span className="text-sm text-gray-500">
                  Mitglied seit {new Date(profile.joinDate).toLocaleDateString('de-DE')}
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Loyalty Points Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-r from-orange-500 to-red-500 rounded-lg shadow-sm p-6 mb-8 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">Treuepunkte</h2>
              <p className="text-3xl font-bold">{profile.loyaltyPoints}</p>
              {getNextTierPoints(profile.loyaltyTier) && (
                <p className="text-orange-100">
                  Noch {getNextTierPoints(profile.loyaltyTier)! - profile.loyaltyPoints} Punkte bis zum nächsten Level
                </p>
              )}
            </div>
            <Gift className="w-12 h-12 text-orange-200" />
          </div>
        </motion.div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="profile" className="flex items-center space-x-2">
              <User className="w-4 h-4" />
              <span>Profil</span>
            </TabsTrigger>
            <TabsTrigger value="orders" className="flex items-center space-x-2">
              <Clock className="w-4 h-4" />
              <span>Bestellungen</span>
            </TabsTrigger>
            <TabsTrigger value="favorites" className="flex items-center space-x-2">
              <Heart className="w-4 h-4" />
              <span>Favoriten</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center space-x-2">
              <Settings className="w-4 h-4" />
              <span>Einstellungen</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="mt-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-lg shadow-sm p-6"
            >
              <h3 className="text-lg font-semibold mb-4">Persönliche Informationen</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    value={profile.name}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">E-Mail</label>
                  <input
                    type="email"
                    value={profile.email}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Telefon</label>
                  <input
                    type="tel"
                    value={profile.phone}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mitglied seit</label>
                  <input
                    type="text"
                    value={new Date(profile.joinDate).toLocaleDateString('de-DE')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                    readOnly
                  />
                </div>
              </div>
              <div className="mt-6">
                <Button className="bg-orange-500 hover:bg-orange-600">
                  Profil bearbeiten
                </Button>
              </div>
            </motion.div>
          </TabsContent>

          <TabsContent value="orders" className="mt-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-lg shadow-sm p-6"
            >
              <h3 className="text-lg font-semibold mb-4">Letzte Bestellungen</h3>
              <div className="space-y-4">
                {profile.recentOrders.map((order) => (
                  <div key={order.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium">Bestellung #{order.id}</h4>
                        <p className="text-sm text-gray-600">
                          {new Date(order.date).toLocaleDateString('de-DE')} • {order.items} Artikel
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">€{order.total.toFixed(2)}</p>
                        <Badge variant="outline" className="text-green-600 border-green-600">
                          {order.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </TabsContent>

          <TabsContent value="favorites" className="mt-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-lg shadow-sm p-6"
            >
              <h3 className="text-lg font-semibold mb-4">Lieblings-Gerichte</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {profile.favoriteItems.map((item) => (
                  <div key={item.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="aspect-square bg-gray-100 rounded-lg mb-3"></div>
                    <h4 className="font-medium">{item.name}</h4>
                    <p className="text-orange-600 font-semibold">€{item.price.toFixed(2)}</p>
                    <Button size="sm" className="w-full mt-2 bg-orange-500 hover:bg-orange-600">
                      In den Warenkorb
                    </Button>
                  </div>
                ))}
              </div>
            </motion.div>
          </TabsContent>

          <TabsContent value="settings" className="mt-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-lg shadow-sm p-6"
            >
              <h3 className="text-lg font-semibold mb-4">Einstellungen</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b">
                  <span>E-Mail-Benachrichtigungen</span>
                  <input type="checkbox" defaultChecked className="rounded" />
                </div>
                <div className="flex items-center justify-between py-3 border-b">
                  <span>SMS-Benachrichtigungen</span>
                  <input type="checkbox" defaultChecked className="rounded" />
                </div>
                <div className="flex items-center justify-between py-3 border-b">
                  <span>Marketing-E-Mails</span>
                  <input type="checkbox" className="rounded" />
                </div>
                <div className="pt-4">
                  <Button variant="outline" className="flex items-center space-x-2 text-red-600 border-red-600 hover:bg-red-50">
                    <LogOut className="w-4 h-4" />
                    <span>Abmelden</span>
                  </Button>
                </div>
              </div>
            </motion.div>
          </TabsContent>
        </Tabs>
      </div>
      </div>
    </>
  );
}
