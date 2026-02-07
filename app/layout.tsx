import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Fish Tank 3D',
  description: 'A relaxing 3D aquarium simulation powered by PlayCanvas',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
