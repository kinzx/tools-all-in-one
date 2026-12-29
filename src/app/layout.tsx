import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import DropleftMenu from '@/components/DropleftMenu';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Tools All-In-One — QR Code, Background Remover & Design Vault',
  description:
    'Buat QR Code vektor (teks, WiFi, vCard), hapus background gambar secara lokal dengan AI ONNX, dan kelola Design Vault.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body>
        {children}
        <DropleftMenu />
      </body>
    </html>
  );
}
