import type { Metadata, Viewport } from 'next';
import { Inter, Archivo } from 'next/font/google';
import './globals.css';

const bodyFont = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const displayFont = Archivo({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'VisualFind — AI Visual Search & Automated Image Grouping',
  description:
    'VisualFind is an AI-powered visual search and image organization platform that helps users discover, categorize and organize large image collections using natural-language queries and visual attributes.',
  keywords: [
    'visual search',
    'image grouping',
    'attribute-based grouping',
    'multi-object search',
    'ZIP export',
    'image organization',
    'object detection',
  ],
  openGraph: {
    title: 'VisualFind — AI Visual Search & Automated Image Grouping',
    description:
      'An AI-powered visual search and image organization platform that helps users discover, categorize and organize large image collections.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#fcfaf7',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bodyFont.variable} ${displayFont.variable} scroll-smooth`}>
      <body className="font-sans bg-eggshell text-ink antialiased">{children}</body>
    </html>
  );
}
