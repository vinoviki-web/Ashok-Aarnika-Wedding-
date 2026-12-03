import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Mukta } from 'next/font/google';
import { wedding } from '@/data/wedding';
import './globals.css';

const display = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500', '600'], style: ['normal', 'italic'], variable: '--font-display' });
const body = Mukta({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-body' });

export const metadata: Metadata = {
  title: `${wedding.couple.first} & ${wedding.couple.second} — Wedding Invitation`,
  description: `${wedding.couple.first} and ${wedding.couple.second} ${wedding.couple.welcome}. ${wedding.ceremony.dateLine}.`,
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#2a0f14' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
