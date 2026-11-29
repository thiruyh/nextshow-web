import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getLists } from '@/lib/data';
import { PLATFORMS, OTT_SLUG, fmtDate, statusText } from '@/lib/format';
import { toCard } from '@/lib/view';
import { breadcrumbLd, itemListLd } from '@/lib/site';
import { MovieGrid } from '@/components/MovieGrid';
import { Crumbs, PageHead, SectionHead } from '@/components/Blocks';
import { JsonLd } from '@/components/JsonLd';

export const revalidate = 3600;
export const dynamicParams = false;
type Props = { params: Promise<{ platform: string }> };

const BY_SLUG = Object.fromEntries(Object.entries(OTT_SLUG).map(([p, s]) => [s, p]));

export function generateStaticParams() {
  return PLATFORMS.map((p) => ({ platform: OTT_SLUG[p] }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const pf = BY_SLUG[(await params).platform];
  if (!pf) return {};
  const { ott } = await getLists();
  const ms = ott.filter((m) => m.ottPlatform === pf);
  return {
    title: `New Tamil Movies on ${pf}: OTT Release Schedule`,
    description: `Latest Tamil OTT releases on ${pf}${ms.length ? ': ' + ms.slice(0, 4).map((m) => m.title).join(', ') : ''}. Confirmed premiere dates, audio languages and status.`,
    alternates: { canonical: `/ott/${OTT_SLUG[pf]}` },
  };
}

export default async function OttPlatform({ params }: Props) {
  const pf = BY_SLUG[(await params).platform];
  if (!pf) notFound();
  const { movies, ott, today } = await getLists();
  const ms = movies.filter((m) => m.ottPlatform === pf && m.ottDate).sort((a, b) => b.ottDate!.localeCompare(a.ottDate!));
  const path = `/ott/${OTT_SLUG[pf]}`;
  const crumbs = [{ name: 'This Week', path: '/' }, { name: 'Streaming Now', path: '/streaming-now' }, { name: `${pf} Tamil`, path }];
  return (
    <div className="wrap">
      <Crumbs items={crumbs} />
      <PageHead title={`New Tamil movies on ${pf}`} sub={`Release schedule of Tamil and Tamil-dubbed films on ${pf}, with confirmed OTT premiere dates.`} />
      <div className="sc pfnav" aria-label="Platforms">
        {PLATFORMS.map((p) => (
          <Link key={p} className="pill" href={`/ott/${OTT_SLUG[p]}`} aria-current={p === pf ? 'page' : undefined}>{p}</Link>
        ))}
      </div>
      {ms.length ? (
        <>
          <div className="tbl">
            <table>
              <thead>
                <tr><th>Film</th><th>OTT date</th><th>Theatrical</th><th>Audio</th><th>Status</th></tr>
              </thead>
              <tbody>
                {ms.map((m) => (
                  <tr key={m.id}>
                    <td><Link href={`/movie/${m.slug}`} scroll={false}>{m.title}</Link></td>
                    <td>{fmtDate(m.ottDate, true)}</td>
                    <td>{m.theatricalDate ? fmtDate(m.theatricalDate) : m.directToOtt ? 'Direct to OTT' : 'TBA'}</td>
                    <td>{m.audio.join(', ')}</td>
                    <td>{statusText(m, today).text}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <section>
            <MovieGrid movies={ms.map((m) => toCard(m, today))} filterable={false} />
          </section>
        </>
      ) : (
        <>
          <div className="blank" style={{ marginTop: 14 }}>
            <b>No verified Tamil releases on {pf} right now</b>
            <p>Films appear here as soon as the premiere date and platform are confirmed by two independent sources.</p>
          </div>
          <section>
            <SectionHead title="Streaming elsewhere" more="/streaming-now" />
            <MovieGrid movies={ott.slice(0, 5).map((m) => toCard(m, today))} filterable={false} />
          </section>
        </>
      )}
      <JsonLd data={[breadcrumbLd(crumbs), itemListLd(`Tamil movies on ${pf}`, ms.map((m) => ({ name: m.title, path: `/movie/${m.slug}` })))]} />
    </div>
  );
}
