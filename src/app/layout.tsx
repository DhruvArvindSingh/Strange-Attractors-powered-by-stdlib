import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Strange Attractors — stdlib Playground',
  description: 'Interactive 3D strange attractor visualization powered by @stdlib',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
