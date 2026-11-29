import type { Metadata } from 'next';
import { getLists } from '@/lib/data';
import { fmtDate } from '@/lib/format';
import { toCard } from '@/lib/view';
import { breadcrumbLd, itemListLd } from '@/lib/site';
import { FilterStrip } from '@/components/FilterStrip';
import { MovieGrid, PersonFilter } from '@/components/MovieGrid';
import { Crumbs, PageHead, SectionHead, SideRail } from '@/components/Blocks';
import { JsonLd } from '@/components/JsonLd';

export const revalidate = 3600;
const CRUMBS = [{ name: 'This Week', path: '/' }, { name: 'In Theatres', path: '/in-theatres' }];

export async function generateMetadata(): Promise<Metadata> {
  const { upcoming } = await getLists();
  return {
    title: 'Tamil Movies in Theatres Now and Releasing Soon',
    description:
      'Tamil movies in theatres now and releasing soon: ' +
      upcoming.slice(0, 3).map((m) => `${m.title} (${fmtDate(m.theatricalDate)})`).join(', ') +
      '. Confirmed dates and box office.',
    alternates: { canonical: '/in-theatres' },
  };
}

export default async function InTheatres() {
  const { today, theatres, upcoming, news, byId, withBo } = await getLists();
  return (
    <>
      <FilterStrip />
      <div className="wrap">
        <Crumbs items={CRUMBS} />
        <PersonFilter />
        <PageHead title="Tamil movies in theatres" sub="Now showing and coming soon to theatres, with confirmed release dates and the latest box office." />
        <div className="lay">
          <div className="mainc">
            <section>
              <SectionHead title="Now showing" sub={`${theatres.length} films`} />
              <MovieGrid movies={theatres.map((m) => toCard(m, today))} />
            </section>
            <section>
              <SectionHead title="Coming soon" sub={`${upcoming.length} films`} id="coming-soon" />
              <MovieGrid movies={upcoming.map((m) => toCard(m, today))} />
            </section>
          </div>
          <SideRail news={news} byId={byId} withBo={withBo} />
        </div>
      </div>
      <JsonLd data={[breadcrumbLd(CRUMBS), itemListLd('Tamil movies in theatres', [...theatres, ...upcoming].map((m) => ({ name: m.title, path: `/movie/${m.slug}` })))]} />
    </>
  );
}
