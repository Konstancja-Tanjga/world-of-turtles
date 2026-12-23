import type { Metadata, Viewport } from 'next';
import { Newsreader, Poltawski_Nowy } from 'next/font/google';
import '@bighat/ui/styles.css';
import './motyw.css';
import './globals.css';
import { AppFrame } from '@/components/AppFrame';
import { ToastProvider } from '@/components/ds';
import { konspekt } from '@/lib/content';
import { AUTORKA, NAZWA } from '@/lib/marka';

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
  title: { default: NAZWA, template: `%s, ${NAZWA}` },
  description: 'Kurs o żółwiach po polsku: historia, budowa w modelach 3D, zachowanie, gatunki świata, opieka nad żółwiem lamparcim i ochrona.',
  authors: [{ name: AUTORKA }],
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
