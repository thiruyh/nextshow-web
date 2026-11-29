import type { Metadata } from 'next';
import { getLists } from '@/lib/data';
import { daysFrom } from '@/lib/format';
import { toCard } from '@/lib/view';
import { breadcrumbLd } from '@/lib/site';
import { FilterStrip } from '@/components/FilterStrip';
import { MovieGrid, PersonFilter } from '@/components/MovieGrid';
import { Crumbs, PageHead, SectionHead, SideRail } from '@/components/Blocks';
import { JsonLd } from '@/components/JsonLd';

export const revalidate = 3600;
const CRUMBS = [{ name: 'This Week', path: '/' }, { name: 'TV Premieres', path: '/tv-premieres' }];

export const metadata: Metadata = {
  title: 'Tamil Movie TV Premieres: Sun TV, Vijay TV, Zee Tamil, Colors Tamil',
  description: 'Upcoming world television premieres of new Tamil movies on Sun TV, Vijay TV, Zee Tamil, Colors Tamil and KTV, with confirmed dates and times.',
  alternates: { canonical: '/tv-premieres' },
};

export default async function TvPremieres() {
  const { today, movies, ott, news, byId, withBo } = await getLists();
  const tv = movies.filter((m) => m.tvChannel && (daysFrom(m.tvPremiereDate, today) ?? 0) >= -7);
  return (
    <>
      <FilterStrip />
      <div className="wrap">
        <Crumbs items={CRUMBS} />
        <PersonFilter />
        <PageHead title="Tamil movie TV premieres" sub="World television premieres of new Tamil films on Sun TV, Vijay TV, Zee Tamil, Colors Tamil and KTV." />
        <div className="lay">
          <div className="mainc">
            <section>
              {tv.length ? (
                <MovieGrid movies={tv.map((m) => toCard(m, today))} />
              ) : (
                <div className="blank">
                  <b>No confirmed TV premieres this week</b>
                  <p>We list a satellite premiere only once the channel, date and time are confirmed by the channel or two independent sources. Premieres will appear here as cards with a channel badge.</p>
                </div>
              )}
            </section>
            <section>
              <SectionHead title="Recently on OTT" sub="Often the next to premiere on TV" more="/streaming-now" />
              <MovieGrid movies={ott.slice(0, 5).map((m) => toCard(m, today))} />
            </section>
          </div>
          <SideRail news={news} byId={byId} withBo={withBo} />
        </div>
      </div>
      <JsonLd data={breadcrumbLd(CRUMBS)} />
    </>
  );
}
