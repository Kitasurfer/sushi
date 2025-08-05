import { Hero } from '@/components/home/Hero';
import { MenuPreview } from '@/components/home/MenuPreview';
import { Features } from '@/components/home/Features';
import { VoiceAssistant } from '@/components/voice/VoiceAssistant';
import { Navigation } from '@/components/layout/Navigation';
import { Footer } from '@/components/layout/Footer';

export default function HomePage() {
  return (
    <>
      <Navigation />
      <main className="min-h-screen">
        <Hero />
        <Features />
        <MenuPreview />
      </main>
      <Footer />
      <VoiceAssistant />
    </>
  );
}
