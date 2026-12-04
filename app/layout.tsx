import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/inter';
import '@fontsource-variable/inter-tight';
import '@fontsource/jetbrains-mono/500.css';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import Reveal from '@/components/Reveal';
import './globals.css';

/* Fonts are self-hosted from npm (Fontsource), so the build needs no network access to Google Fonts. */

export const metadata: Metadata = {
  metadataBase: new URL('https://qrypto.network'),
  title: { default: 'qrypto · Keep your crypto safe from tomorrow’s computers', template: '%s · qrypto' },
  description: 'Future quantum computers may unlock some crypto wallets. qrypto will show you which of yours are at risk, and move them to safety, in plain words.',
  openGraph: {
    title: 'qrypto · Keep your crypto safe from tomorrow’s computers',
    description: 'See which of your wallets are at quantum risk, and move them to safety, in plain words.',
    url: 'https://qrypto.network',
    siteName: 'qrypto',
    type: 'website'
  },
  twitter: { card: 'summary_large_image', title: 'qrypto', description: 'Keep your crypto safe from tomorrow’s computers.' }
};

export const viewport: Viewport = { themeColor: '#0e1116', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        <main>{children}</main>
        <Footer />
        <Reveal />
      </body>
    </html>
  );
}
