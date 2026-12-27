import type { Metadata, Viewport } from 'next';
import { Newsreader, Poltawski_Nowy } from 'next/font/google';
import '@bighat/ui/styles.css';
import './motyw.css';
import './globals.css';
import { AppFrame } from '@/components/AppFrame';
import { ToastProvider } from '@/components/ds';
import { konspekt } from '@/lib/content';
import { ADRES, AUTORKA, NAZWA, X } from '@/lib/marka';

// Titles: an antiqua drawn for Polish, its diacritics designed in from the start.
const poltawski = Poltawski_Nowy({
  subsets: ['latin', 'latin-ext'],
  style: ['normal', 'italic'],
  variable: '--font-poltawski',
  display: 'swap',
});

// Reading: optical sizes from captions to display, and an italic for Latin names.
const newsreader = Newsreader({
  subsets: ['latin', 'latin-ext'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  variable: '--font-newsreader',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(ADRES),
  title: { default: NAZWA, template: `%s, ${NAZWA}` },
  // At most 160 characters, which is what a link preview shows.
  description: `Kurs o żółwiach: historia, budowa w 3D, gatunki świata, opieka i ochrona. Pomysł i zdjęcia Teksas: ${AUTORKA}; treść, modele i kod z Claude.`,
  authors: [{ name: AUTORKA }],
  creator: AUTORKA,
  // A page's preview takes its own title and description; the card (opengraph-image.tsx) is shared by all.
  openGraph: { type: 'website', locale: 'pl_PL', siteName: NAZWA },
  twitter: { card: 'summary_large_image', site: X, creator: X },
  robots: { index: false, follow: false }, // a private course: the link works, search engines stay out
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f5ee' },
    { media: '(prefers-color-scheme: dark)', color: '#19120c' },
  ],
};

export default async function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="pl" className={`${poltawski.variable} ${newsreader.variable}`}>
      <body className="bh-root">
        <ToastProvider>
          <AppFrame moduly={await konspekt()}>{children}</AppFrame>
        </ToastProvider>
      </body>
    </html>
  );
}
