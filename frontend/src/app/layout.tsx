/**
 * Root layout component for the Next.js application
 */

import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'OTP Microservice',
  description: 'A secure OTP (One-Time Password) microservice with REST API and Web GUI',
  keywords: ['OTP', 'TOTP', 'HOTP', '2FA', 'Authentication', 'Security'],
  authors: [{ name: 'OTP Microservice Team' }],
  viewport: 'width=device-width, initial-scale=1',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} h-full bg-gray-50`}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}

