import type { ReactNode } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

/** Kerangka halaman publik: navbar, <main id="konten">, footer. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main id="konten" tabIndex={-1} className="flex-1 focus-visible:shadow-none focus-visible:outline-none">
        {children}
      </main>
      <Footer />
    </div>
  );
}
