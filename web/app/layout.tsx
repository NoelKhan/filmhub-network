import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'FilmHub Network - Connect, Create, Collaborate',
  description: 'The social network for the film industry. Connect with actors, filmmakers, and industry professionals.',
  keywords: ['film', 'movies', 'actors', 'filmmakers', 'networking', 'marketplace', 'equipment rental'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
