import type { Metadata } from 'next';
import { getLists } from '@/lib/data';
import Link from 'next/link';
import type { Movie } from '@/types/movie';
import { avatarBackground, bookingUrl, firstSentences, fmtDate, initials, runtime, statusText, watchUrl } from '@/lib/format';
import { toCard } from '@/lib/view';
import { SITE_URL, ORG_LD, itemListLd } from '@/lib/site';
import { FilterStrip } from '@/components/FilterStrip';
import { MovieGrid, PersonFilter, SegRail } from '@/components/MovieGrid';
import { NewsList, SectionHead, SideRail } from '@/components/Blocks';
import { Hero, type Slide } from '@/components/Hero';
import { Icon } from '@/components/Icon';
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

function slideFor(m: Movie, today: string): Slide {
  const s = statusText(m, today);
  const w = watchUrl(m);
  const b = bookingUrl(m);
  const flag =
    m.stage === 'on_ott' ? `New on ${m.ottPlatform}` : m.stage === 'in_theatres' ? 'In theatres now' : s.text;
  return {
    id: m.id,
    slug: m.slug,
    title: m.title,
    stage: m.stage,
    flag,
    meta: [m.year ? String(m.year) : '', runtime(m.runtimeMin).label, m.genres.slice(0, 2).join(', '), m.dubbed ? `Tamil dub of ${m.originalLanguage}` : 'Tamil']
      .filter(Boolean),
    cert: m.certificate,
    blurb: firstSentences(m.tagline || m.synopsis, 2),
    cta: w
      ? { href: w, label: `Watch on ${m.ottPlatform}`, icon: 'play', external: true }
      : b
        ? { href: b, label: 'Book Tickets', icon: 'ticket', external: true }
        : null,
  };
}

export default async function ThisWeek() {
  const { today, thisWeek, ott, theatres, upcoming, news, byId, withBo, ottSoon, people } = await getLists();
  const comingNext = upcoming.filter((m) => !thisWeek.includes(m));
  const c = (ms: Movie[]) => ms.map((m) => toCard(m, today));
  const featured = [...thisWeek, ...ott, ...theatres].filter((m, i, a) => a.indexOf(m) === i).slice(0, 5);
  const stars = people.filter((p) => (p.nextshow ?? []).length).slice(0, 14);
  const quick = [
    { href: '/streaming-now', icon: 'tv' as const, t: 'Streaming now', s: 'New on OTT', n: ott.length },
    { href: '/in-theatres', icon: 'ticket' as const, t: 'In theatres', s: 'Book tickets', n: theatres.length },
    { href: '/in-theatres#coming-soon', icon: 'cal' as const, t: 'Coming soon', s: 'Release dates', n: upcoming.length },
    { href: '/news', icon: 'news' as const, t: 'News', s: 'Fact-checked', n: news.length },
  ];
  return (
    <>
      <div className="wrap">
        <h1 className="sr">Tamil movies this week: OTT releases, theatres and news</h1>
        <div className="hero">
          <Hero slides={featured.map((m) => slideFor(m, today))} />
          <aside className="trend glass" aria-labelledby="trend-h">
            <div className="hd">
              <b id="trend-h">Trending news</b>
              <span className="livetag"><i aria-hidden="true" />Updated daily</span>
            </div>
            <NewsList news={news} byId={byId} n={6} />
            <Link className="more" href="/news">All news <Icon name="arrow" /></Link>
          </aside>
        </div>
        <nav className="quick" aria-label="Browse">
          {quick.map((q) => (
            <Link key={q.href} className="qt glass" href={q.href}>
              <span className="qi"><Icon name={q.icon} /></span>
              <span><b>{q.t}</b><span>{q.s}</span></span>
              <span className="n">{q.n}</span>
            </Link>
          ))}
        </nav>
      </div>
      <FilterStrip />
      <div className="wrap">
        <PersonFilter />
        <section className="home-s">
          <SectionHead
            title="Out this week"
            sub={`${fmtDate(today)} to ${fmtDate(addDays(today, 7))} · ${thisWeek.length} films`}
          />
          <MovieGrid movies={c(thisWeek)} rail empty="No new releases this week match these filters." />
        </section>
        <div className="home-s">
          <SegRail
            tabs={[
              { key: 'ott', label: 'Streaming', movies: c(ott), more: '/streaming-now' },
              { key: 'th', label: 'New in theatres', movies: c(theatres), more: '/in-theatres' },
            ]}
          />
        </div>
        {ottSoon.length > 0 && (
          <section className="home-s">
            <SectionHead title="OTT countdown" sub="Confirmed streaming dates" more="/streaming-now" />
            <MovieGrid movies={c(ottSoon)} rail />
          </section>
        )}
        {comingNext.length > 0 && (
          <section className="home-s">
            <SectionHead title="Coming next" sub={`${comingNext.length} films`} more="/in-theatres#coming-soon" />
            <MovieGrid movies={c(comingNext)} rail />
          </section>
        )}
        <div className="lay home-s">
          <div className="mainc">
            {stars.length > 0 && (
              <section>
                <SectionHead title="Stars in the news" />
                <div className="stars">
                  {stars.map((p) => (
                    <Link key={p.id} href={`/star/${p.slug}`}>
                      <span className="av" style={{ background: avatarBackground(p.name) }}>{initials(p.name)}</span>
                      <b>{p.name}</b>
                      <small>{(p.roles ?? '').split(',')[0]}</small>
                    </Link>
                  ))}
                </div>
              </section>
            )}
            <section className="home-s">
              <SectionHead title="Why Next Show" />
              <div className="trust">
                <div className="glass"><span className="ti"><Icon name="cal" /></span><span><b>Confirmed dates</b><span>Every date and platform checked against two or more sources.</span></span></div>
                <div className="glass"><span className="ti"><Icon name="film" /></span><span><b>One page per film</b><span>Every language version and dub lives under one movie ID.</span></span></div>
                <div className="glass"><span className="ti"><Icon name="news" /></span><span><b>Positive news only</b><span>Celebrating films and the people who make them.</span></span></div>
              </div>
            </section>
          </div>
          <SideRail news={news} byId={byId} withBo={withBo} showNews={false} />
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
