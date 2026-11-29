import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLists, getPeople, getPerson } from '@/lib/data';
import { avatarBackground, firstSentences, initials } from '@/lib/format';
import { toCard } from '@/lib/view';
import { absolute, breadcrumbLd } from '@/lib/site';
import { Crumbs, SectionHead } from '@/components/Blocks';
import { MovieGrid } from '@/components/MovieGrid';
import { ShareButton } from '@/components/ShareButton';
import { JsonLd } from '@/components/JsonLd';

export const revalidate = 3600;
type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPeople()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPerson((await params).slug);
  if (!p) return {};
  const { movies } = await getLists();
  const films = movies.filter((m) => (p.nextshow ?? []).some((x) => x.movie.toLowerCase() === m.title.toLowerCase()));
  return {
    title: `${p.name}: Movies, Upcoming Films and Career`,
    description:
      `${p.name}, ${(p.roles ?? '').toLowerCase()}: ${firstSentences(p.summary, 1).slice(0, 120)}` +
      (films.length ? ` Now: ${films.map((m) => m.title).join(', ')}.` : ''),
    alternates: { canonical: `/star/${p.slug}` },
    openGraph: { type: 'profile' },
  };
}

export default async function Star({ params }: Props) {
  const p = await getPerson((await params).slug);
  if (!p) notFound();
  const { movies, today } = await getLists();
  const films = movies.filter((m) => (p.nextshow ?? []).some((x) => x.movie.toLowerCase() === m.title.toLowerCase()));
  const fil = (p.filmography ?? []).filter((f) => f.title).slice(0, 12);
  const path = `/star/${p.slug}`;
  const crumbs = [{ name: 'This Week', path: '/' }, { name: p.name, path }];
  return (
    <div className="wrap">
      <Crumbs items={crumbs} />
      <div className="mv star">
        <span className="av xl" style={{ background: avatarBackground(p.name) }}>{initials(p.name)}</span>
        <div className="mvd">
          <span className="st">{p.roles}</span>
          <h1>{p.name}</h1>
          <p className="syn">{p.summary}</p>
          <div className="acts">
            <ShareButton url={absolute(path)} title={p.name} />
          </div>
        </div>
      </div>
      <div className="lay">
        <div className="mainc">
          {films.length > 0 && (
            <section>
              <SectionHead title="On Next Show now" />
              <MovieGrid movies={films.map((m) => toCard(m, today))} filterable={false} />
            </section>
          )}
          {fil.length > 0 && (
            <section>
              <SectionHead title="Recent films" />
              <ul className="list box">
                {fil.map((f, i) => (
                  <li key={f.title + i}>
                    <b>{f.title}</b>
                    <span>{[f.year, f.role, f.character].filter(Boolean).join(' · ')}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <aside className="side">
          {!!p.known_for?.length && (
            <section className="box"><h2>Known for</h2><ul className="chk">{p.known_for.slice(0, 8).map((k) => <li key={k}>{k}</li>)}</ul></section>
          )}
          {!!p.awards?.length && (
            <section className="box"><h2>Awards</h2><ul className="chk">{p.awards.slice(0, 8).map((k) => <li key={k}>{k}</li>)}</ul></section>
          )}
          {!!p.upcoming?.length && (
            <section className="box"><h2>Upcoming</h2><ul className="chk">{p.upcoming.slice(0, 8).map((u) => <li key={u.title}>{u.title}{u.role ? ` (${u.role})` : ''}</li>)}</ul></section>
          )}
          {p.debut?.film && (
            <section className="box"><dl className="kv"><dt>Debut</dt><dd>{p.debut.film} ({p.debut.year})</dd><dt>Person ID</dt><dd>{p.id}</dd></dl></section>
          )}
        </aside>
      </div>
      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          { '@context': 'https://schema.org', '@type': 'Person', name: p.name, url: absolute(path), jobTitle: p.roles, description: firstSentences(p.summary, 2), award: p.awards?.length ? p.awards : undefined },
        ]}
      />
    </div>
  );
}
