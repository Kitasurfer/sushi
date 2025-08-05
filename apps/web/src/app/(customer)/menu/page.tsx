import { Metadata } from 'next';
import { Navigation } from '@/components/layout/Navigation';
import { MenuGrid } from '@/components/menu/MenuGrid';
import { VoiceAssistant } from '@/components/voice/VoiceAssistant';

export const metadata: Metadata = {
  title: 'Speisekarte | Sushi Meister Nürtingen',
  description: 'Entdecken Sie unsere frischen Sushi-Kreationen. Bestellen Sie online für Lieferung oder Abholung.',
};

export default function MenuPage() {
  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gray-50">
        <MenuGrid />
        <VoiceAssistant />
      </div>
    </>
  );
}
