import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Kontakt | Sushi Meister Nürtingen',
  description: 'Kontaktieren Sie Sushi Meister Nürtingen. Reservierungen, Bestellungen und Anfragen. Kirchheimer Str. 85, 72622 Nürtingen. Tel: +49 (0) 7022 987 654 3',
  keywords: 'Sushi Nürtingen Kontakt, Reservierung, Bestellung, Telefon, Adresse',
  openGraph: {
    title: 'Kontakt | Sushi Meister Nürtingen',
    description: 'Kontaktieren Sie uns für Reservierungen und Bestellungen',
    type: 'website',
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
