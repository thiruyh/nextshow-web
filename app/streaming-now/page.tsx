import type { Metadata } from 'next';
import Link from 'next/link';
import { getLists } from '@/lib/data';
import { PLATFORMS, OTT_SLUG } from '@/lib/format';
import { toCard } from '@/lib/view';
import { breadcrumbLd, itemListLd } from '@/lib/site';
import { FilterStrip } from '@/components/FilterStrip';
import { MovieGrid, PersonFilter } from '@/components/MovieGrid';
import { Crumbs, PageHead, SectionHead, SideRail } from '@/components/Blocks';
import { JsonLd } from '@/components/JsonLd';

export const revalidate = 3600;
const CRUMBS = [{ name: 'This Week', path: '/' }, { name: 'Streaming Now', path: '/streaming-now' }];

export async function generateMetadata(): Promise<Metadata> {
  const { ott } = await getLists();
  return {
    title: 'New Tamil OTT Releases Streaming Now: Netflix, Prime Video, JioHotstar, SonyLIV, ZEE5',
    description:
      'New Tamil OTT releases streaming now: ' +
      ott.slice(0, 4).map((m) => `${m.title} on ${m.ottPlatform}`).join(', ') +
      '. Confirmed premiere dates and where to watch.',
    alternates: { canonical: '/streaming-now' },
  };
}

export default async function StreamingNow() {
  const { today, ott, ottSoon, news, byId, withBo } = await getLists();
  const pfs = Array.from(new Set(ott.map((m) => m.ottPlatform))).sort();
  return (
    <>
      <FilterStrip />
      <div className="wrap">
        <Crumbs items={CRUMBS} />
        <PersonFilter />
        <PageHead
          title="New Tamil movies streaming now"
          sub="Every Tamil and Tamil-dubbed film now on Netflix, Prime Video, JioHotstar, SonyLIV, ZEE5 and more, with its confirmed premiere date. Tap Watch to open it on the platform."
        />
        <div className="lay">
          <div className="mainc">
            <section>
              <SectionHead title="Streaming now" sub={`${ott.length} films on ${pfs.join(', ')}`} />
              <MovieGrid movies={ott.map((m) => toCard(m, today))} />
            </section>
            <section>
              <SectionHead title="Release schedule by platform" />
              <div className="sc pfnav">
                {PLATFORMS.map((p) => (
                  <Link key={p} className="pill" href={`/ott/${OTT_SLUG[p]}`}>{p} Tamil</Link>
                ))}
              </div>
            </section>
            <section id="countdown">
              <SectionHead title="OTT countdown" sub="Confirmed upcoming OTT dates" />
              {ottSoon.length ? (
                <MovieGrid movies={ottSoon.map((m) => toCard(m, today))} />
              ) : (
                <p className="note">No confirmed OTT dates coming up yet. Films in theatres move here as soon as their OTT date and platform are confirmed.</p>
              )}
            </section>
          </div>
          <SideRail news={news} byId={byId} withBo={withBo} />
        </div>
      </div>
      <JsonLd data={[breadcrumbLd(CRUMBS), itemListLd('Tamil movies streaming now', ott.map((m) => ({ name: m.title, path: `/movie/${m.slug}` })))]} />
    </>
  );
}
