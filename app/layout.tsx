import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { getLists } from '@/lib/data';
import { fmtDate, statusText } from '@/lib/format';
import { SITE_URL, ORG_NAME } from '@/lib/site';
import type { SearchItem } from '@/lib/view';
import { Providers } from '@/components/Providers';
import { Header, BottomBar } from '@/components/Header';

const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], display: 'swap', variable: '--font-inter' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Next Show: Tamil Movies This Week, OTT Releases, Theatres and News', template: '%s | Next Show' },
  description: 'Tamil and Tamil-dubbed movies: new OTT releases, theatre releases, box office and positive, fact-checked cinema news.',
  applicationName: ORG_NAME,
  robots: { index: true, follow: true, 'max-image-preview': 'large' },
  openGraph: { siteName: ORG_NAME, locale: 'en_IN', type: 'website' },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#09090B', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default async function RootLayout({ children, modal }: { children: React.ReactNode; modal: React.ReactNode }) {
  const { movies, people, news, asOf, upcoming, theatres, ott, byId } = await getLists();
  const minis = Object.fromEntries(movies.map((m) => [m.id, { title: m.title, slug: m.slug, status: statusText(m).text }]));
  const index: SearchItem[] = [
    ...[...upcoming, ...theatres, ...ott].map((m) => ({
      t: m.title,
      type: 'Film' as const,
      d: statusText(m).text,
      u: `/movie/${m.slug}`,
      id: m.id,
      k: [m.title, ...m.aka, m.stage.replace('_', ' '), m.stage === 'upcoming' ? 'coming soon upcoming' : '', m.ottPlatform ?? '', ...m.genres,
        ...Object.values(m.crew).flat(), ...m.cast.map((c) => c.name)].join(' ').toLowerCase(),
    })),
    ...people.map((p) => ({
      t: p.name, type: 'Star' as const, d: p.roles ?? '', u: `/star/${p.slug}`,
      k: [p.name, p.roles ?? '', ...(p.nextshow ?? []).map((x) => x.movie)].join(' ').toLowerCase(),
    })),
    ...news.map((a) => ({
      t: a.title, type: 'News' as const, d: fmtDate(a.date), u: `/news/${a.slug}`,
      k: [a.title, a.category, byId.get(a.movieId)?.title ?? ''].join(' ').toLowerCase(),
    })),
  ];
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Providers minis={minis}>
          <Header index={index} />
          <main id="main">{children}</main>
          <footer className="foot">
            <div className="wrap">
              <span>© 2026 NextShow.ai · Tamil and Tamil-dubbed films, in English · Updated {fmtDate(asOf, true)}</span>
              <span>Every date and platform is confirmed by two or more independent sources. Positive news only.</span>
            </div>
          </footer>
          <BottomBar />
          {modal}
        </Providers>
      </body>
    </html>
  );
}
