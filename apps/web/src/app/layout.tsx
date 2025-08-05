import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import { ToastProvider } from '@/components/ui/Toast';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Sushi Meister Nürtingen - Premium Sushi Restaurant',
  description: 'Erleben Sie authentische japanische Küche in Nürtingen. Bestellen Sie online für Lieferung oder Abholung.',
  keywords: 'sushi, nürtingen, lieferung, japanisch, restaurant',
  openGraph: {
    title: 'Sushi Meister Nürtingen',
    description: 'Premium Sushi Restaurant mit KI-Assistent',
    images: ['/og-image.jpg'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de" suppressHydrationWarning>
      <body className={inter.className}>
        <ToastProvider>
          <Providers>
            <main>{children}</main>
          </Providers>
        </ToastProvider>
      </body>
    </html>
  );
}
