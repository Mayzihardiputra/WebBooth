import type { ReactNode } from 'react';
import SiteLayout from './SiteLayout';
import { SITE } from '../config/site';

/** Kerangka halaman legal: judul, tanggal pembaruan, dan konten bergaya artikel. */
export default function LegalLayout({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <SiteLayout>
      <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 md:py-20">
        <p className="eyebrow">Diperbarui {SITE.legalUpdated}</p>
        <h1 className="mt-4 text-4xl sm:text-5xl">{title}</h1>
        <p className="mt-5 text-xl text-ink-muted">{intro}</p>
        <div className="legal mt-10 space-y-8 text-lg leading-relaxed [&_h2]:text-2xl [&_li]:mt-2 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6 [&_a]:font-semibold [&_a]:underline [&_a]:decoration-pink [&_a]:decoration-2 [&_a]:underline-offset-4">
          {children}
        </div>
        {SITE.contactEmail ? (
          <section className="mt-8 text-lg">
            <h2 className="text-2xl">Kontak</h2>
            <p className="mt-3">
              Ada pertanyaan? Kirim email ke{' '}
              <a className="font-semibold underline decoration-pink decoration-2 underline-offset-4" href={`mailto:${SITE.contactEmail}`}>
                {SITE.contactEmail}
              </a>
              .
            </p>
          </section>
        ) : null}
      </article>
    </SiteLayout>
  );
}
