import type { Metadata, Viewport } from 'next';
import {
  Atkinson_Hyperlegible_Next,
  IBM_Plex_Mono,
  Newsreader,
  Noto_Sans_Sinhala,
  Noto_Sans_Tamil,
} from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import { ToasterClient } from '@/components/ui/ToasterClient';
import './globals.css';
import 'goey-toast/styles.css';
import { AuthBootstrap } from '@/components/auth/AuthBootstrap';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale } from 'next-intl/server';

// Interface and body text. Designed so I l 1 and O 0 stay distinct, which matters
// for exam codes and ISBNs.
const ui = Atkinson_Hyperlegible_Next({
  subsets: ['latin'],
  variable: '--font-ui',
  display: 'swap',
  // Next has no size-adjust metrics for this font and warns on every request
  // if it tries to build a fallback; name the fallback stack ourselves.
  adjustFontFallback: false,
  fallback: ['ui-sans-serif', 'system-ui', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif'],
});

// Headings and resource titles.
const display = Newsreader({
  subsets: ['latin'],
  variable: '--font-newsreader',
  display: 'swap',
});

// Catalogue lines, counts and file sizes. Not preloaded; it swaps in.
const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
  display: 'swap',
  preload: false,
});

// Only downloaded when Sinhala or Tamil characters appear (unicode-range).
const sinhala = Noto_Sans_Sinhala({
  subsets: ['sinhala'],
  variable: '--font-sinhala',
  display: 'swap',
  preload: false,
});
const tamil = Noto_Sans_Tamil({
  subsets: ['tamil'],
  variable: '--font-tamil',
  display: 'swap',
  preload: false,
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f6f2' },
    { media: '(prefers-color-scheme: dark)', color: '#15181a' },
  ],
};

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://openshelf.app';

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: 'OpenShelf — Free Global E-Library',
    template: '%s | OpenShelf',
  },
  description:
    'OpenShelf is an open-source global e-library. Discover, read, and share free books, papers, audio, and courses — contributed by the community.',
  keywords: [
    'ebooks',
    'free library',
    'open source',
    'books',
    'research papers',
    'audiobooks',
    'courses',
  ],
  authors: [{ name: 'OpenShelf' }],
  creator: 'OpenShelf',
  openGraph: {
    type: 'website',
    siteName: 'OpenShelf',
    title: 'OpenShelf — Free Global E-Library',
    description: 'Discover and share free books, papers, audio, and courses.',
    url: BASE_URL,
    images: [
      {
        url: '/og-default.png', // 1200×630 static fallback
        width: 1200,
        height: 630,
        alt: 'OpenShelf — Free Global E-Library',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OpenShelf — Free Global E-Library',
    description: 'Discover and share free books, papers, audio, and courses.',
    images: ['/og-default.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
    },
  },
  alternates: {
    canonical: BASE_URL,
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${ui.variable} ${display.variable} ${mono.variable} ${sinhala.variable} ${tamil.variable}`}
    >
      <body>
        <NextIntlClientProvider>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <AuthBootstrap />
            {children}
            <ToasterClient />
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
