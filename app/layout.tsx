import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'NexaERP',
  description: 'Operations, inventory, and financial ledger platform.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[var(--color-canvas)] text-[var(--color-text)] antialiased selection:bg-zinc-700 selection:text-white">
        {children}
      </body>
    </html>
  );
}
