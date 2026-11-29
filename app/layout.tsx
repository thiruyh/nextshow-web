import type { Metadata, Viewport } from 'next';
import { Lexend } from 'next/font/google';
import Link from 'next/link';
import './globals.css';
import { getLists } from '@/lib/data';
import { fmtDate, statusText } from '@/lib/format';
import { SITE_URL, ORG_NAME, NAV } from '@/lib/site';
import { PLATFORMS, OTT_SLUG } from '@/lib/format';
import type { SearchItem } from '@/lib/view';
import { Providers } from '@/components/Providers';
import { Header, BottomBar } from '@/components/Header';

const lexend = Lexend({ subsets: ['latin'], weight: ['300', '400', '500', '600', '700', '800'], display: 'swap', variable: '--font-lexend' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Next Show: Tamil Movies This Week, OTT Releases, Theatres and News', template: '%s | Next Show' },
  description: 'Tamil and Tamil-dubbed movies: new OTT releases, theatre releases, box office and positive, fact-checked cinema news.',
  applicationName: ORG_NAME,
  robots: { index: true, follow: true, 'max-image-preview': 'large' },
  openGraph: { siteName: ORG_NAME, locale: 'en_IN', type: 'website' },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#0B0B0F', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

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
    <html lang="en" className={lexend.variable}>
      <body>
        <div className="amb" aria-hidden="true" />
        <a className="skip" href="#main">Skip to content</a>
        <Providers minis={minis}>
          <Header index={index} />
          <main id="main">{children}</main>
          <footer className="foot">
            <div className="wrap">
              <div>
                <Link className="logo brandl" href="/" aria-label="Next Show home">
                  <span className="a">NEXT</span>
                  <span className="b">SHOW</span>
                  <small>.ai</small>
                </Link>
                <p>Tamil and Tamil-dubbed films, in English. Every date and platform is confirmed by two or more independent sources. Positive news only.</p>
                <p>Updated {fmtDate(asOf, true)} · © 2026 NextShow.ai</p>
              </div>
              <nav aria-label="Sections">
                <h4>Sections</h4>
                {NAV.map((n) => <Link key={n.href} href={n.href}>{n.label}</Link>)}
              </nav>
              <nav aria-label="OTT platforms">
                <h4>OTT platforms</h4>
                {PLATFORMS.map((p) => <Link key={p} href={`/ott/${OTT_SLUG[p]}`}>{p}</Link>)}
              </nav>
            </div>
          </footer>
          <BottomBar />
          {modal}
        </Providers>
      </body>
    </html>
  );
}
