import type { Metadata } from 'next';
import { getLists } from '@/lib/data';
import { fmtDate } from '@/lib/format';
import { toCard } from '@/lib/view';
import { SITE_URL, ORG_LD, itemListLd } from '@/lib/site';
import { FilterStrip } from '@/components/FilterStrip';
import { MovieGrid, PersonFilter } from '@/components/MovieGrid';
import { PageHead, SectionHead, SideRail } from '@/components/Blocks';
import { JsonLd } from '@/components/JsonLd';

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { upcoming } = await getLists();
  const nxt = upcoming[0];
  return {
    title: { absolute: 'Next Show: Tamil Movies This Week, OTT Releases, Theatres and News' },
    description:
      'This week in Tamil cinema: new theatre releases, OTT premieres on Netflix, Prime Video, JioHotstar, SonyLIV and ZEE5, box office and news.' +
      (nxt ? ` Next release: ${nxt.title} on ${fmtDate(nxt.theatricalDate)}.` : ''),
    alternates: { canonical: '/' },
  };
}

function addDays(iso: string, n: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export default async function ThisWeek() {
  const { today, thisWeek, ott, theatres, upcoming, news, byId, withBo } = await getLists();
  const comingNext = upcoming.filter((m) => !thisWeek.includes(m));
  const c = (ms: typeof ott) => ms.map((m) => toCard(m, today));
  return (
    <>
      <FilterStrip />
      <div className="wrap">
        <PersonFilter />
        <PageHead
          title="This week in Tamil cinema"
          sub={`${fmtDate(today)} to ${fmtDate(addDays(today, 7))}: what opens in theatres, what just landed on OTT, and what to book.`}
        />
        <div className="lay">
          <div className="mainc">
            <section>
              <SectionHead title="Out this week and new this weekend" sub={`${thisWeek.length} films`} />
              <MovieGrid movies={c(thisWeek)} empty="No new releases this week match these filters." />
            </section>
            <section>
              <SectionHead title="Streaming now" sub={`${ott.length} films`} more="/streaming-now" />
              <MovieGrid movies={c(ott.slice(0, 5))} />
            </section>
            <section>
              <SectionHead title="In theatres" sub={`${theatres.length} films`} more="/in-theatres" />
              <MovieGrid movies={c(theatres.slice(0, 5))} />
            </section>
            {comingNext.length > 0 && (
              <section>
                <SectionHead title="Coming next" sub={`${comingNext.length} films`} more="/in-theatres#coming-soon" />
                <MovieGrid movies={c(comingNext.slice(0, 5))} />
              </section>
            )}
          </div>
          <SideRail news={news} byId={byId} withBo={withBo} />
        </div>
      </div>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'NextShow.ai',
            url: SITE_URL,
            potentialAction: {
              '@type': 'SearchAction',
              target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
              'query-input': 'required name=search_term_string',
            },
          },
          { '@context': 'https://schema.org', ...ORG_LD },
          itemListLd('Tamil movies this week', thisWeek.map((m) => ({ name: m.title, path: `/movie/${m.slug}` }))),
        ]}
      />
    </>
  );
}
