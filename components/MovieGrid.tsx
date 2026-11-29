'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { CardData } from '@/lib/view';
import { Art } from './Art';
import { Icon } from './Icon';
import { useSite } from './Providers';
import { useTilt } from './Tilt';

export function Badge({ stage, platform }: { stage: CardData['stage']; platform: string }) {
  if (stage === 'on_ott') return <span className="bdg live"><i />{platform}</span>;
  if (stage === 'in_theatres') return <span className="bdg">In Theatres</span>;
  return <span className="bdg fdfs">Coming Soon</span>;
}

export function SaveButton({ id, title, stage, className = 'save', withLabel = false }: { id: string; title: string; stage: CardData['stage']; className?: string; withLabel?: boolean }) {
  const { watchlist, toggleWatch } = useSite();
  const on = watchlist.includes(id);
  const label = stage === 'on_ott' ? 'Add to watchlist' : stage === 'in_theatres' ? 'Notify on OTT' : 'Notify Me on OTT';
  return (
    <button className={className} type="button" aria-pressed={on} aria-label={withLabel ? undefined : `${label}: ${title}`} title={label} onClick={() => toggleWatch(id)}>
      <Icon name={stage === 'on_ott' ? 'bookmark' : 'bell'} />
      {withLabel && <span>{on ? 'Saved' : label}</span>}
    </button>
  );
}

export function Pulse({ id, released, big = false }: { id: string; released: boolean; big?: boolean }) {
  const { votes, vote } = useSite();
  const opts = released
    ? [['blockbuster', 'Blockbuster'], ['onetime', 'One-Time'], ['skip', 'Skip']]
    : [['fdfs', 'Booking FDFS'], ['ott', 'Wait for OTT']];
  return (
    <div className={`pulse${released ? '' : ' two'}${big ? ' big' : ''}`} role="group" aria-label={released ? 'Audience pulse' : 'FDFS hype'}>
      {opts.map(([v, l]) => (
        <button key={v} type="button" data-vote={v} aria-pressed={votes[id] === v} onClick={() => vote(id, v)}>
          {l}
        </button>
      ))}
    </div>
  );
}

export function MovieCard({ m }: { m: CardData }) {
  const href = `/movie/${m.slug}`;
  const tilt = useTilt<HTMLElement>();
  return (
    <article className="card tilt" {...tilt}>
      <span className="shine" aria-hidden="true" />
      <div className="pw">
        <Link className="poster" href={href} scroll={false} aria-label={`${m.title}: quick view`}>
          <Art title={m.title} />
        </Link>
        <div className="badges">
          <Badge stage={m.stage} platform={m.platform} />
        </div>
        <SaveButton id={m.id} title={m.title} stage={m.stage} />
      </div>
      <div className="cb">
        <span className={`st ${m.status.kind}`}>{m.status.text}</span>
        <h3>
          <Link href={href} scroll={false}>{m.title}</Link>
        </h3>
        {(m.genres.length > 0 || m.meta) && (
          <div className="tags">
            {(m.genres.length ? m.genres : [m.meta]).map((g) => <span key={g}>{g}</span>)}
          </div>
        )}
        {m.director && (
          <p className="line"><Icon name="film" /><span>Dir. {m.director}</span></p>
        )}
        {m.cast && (
          <p className="line"><Icon name="user" /><span>{m.cast}</span></p>
        )}
        <Pulse id={m.id} released={m.stage !== 'upcoming'} />
      </div>
    </article>
  );
}

export function matches(m: CardData, f: { pf: string; flag: string; person: string }, lang: string): boolean {
  return (
    (!f.pf || m.platform === f.pf) &&
    (!lang || m.lang === lang) &&
    (!f.flag || (m.flags as string[]).includes(f.flag)) &&
    (!f.person || m.people.includes(f.person.toLowerCase()))
  );
}

/** A card grid that respects the platform strip, the language pill and cast filters. */
export function MovieGrid({ movies, empty = 'Nothing matches these filters yet.', filterable = true, rail = false }: { movies: CardData[]; empty?: string; filterable?: boolean; rail?: boolean }) {
  const { filters, lang } = useSite();
  const shown = filterable ? movies.filter((m) => matches(m, filters, lang)) : movies;
  return (
    <>
      <div className={rail ? 'grid rail' : 'grid'}>
        {shown.map((m) => (
          <MovieCard key={m.id} m={m} />
        ))}
      </div>
      {shown.length === 0 && <p className="empty">{empty}</p>}
    </>
  );
}

export function PersonFilter() {
  const { filters, setFilters } = useSite();
  if (!filters.person) return null;
  return (
    <div className="pfilter">
      Showing films with <b>{filters.person}</b>
      <button type="button" className="pill" onClick={() => setFilters({ person: '' })}>Clear</button>
    </div>
  );
}

/** Two rails behind a segmented toggle, as on nextshow.in ("Streaming" or "New in theatres"). */
export function SegRail({ tabs }: { tabs: { key: string; label: string; movies: CardData[]; more: string }[] }) {
  const [k, setK] = useState(tabs[0]?.key ?? '');
  const t = tabs.find((x) => x.key === k) ?? tabs[0];
  if (!t) return null;
  return (
    <section>
      <div className="sh">
        <div>
          <h2>Recently added</h2>
          <span className="sub">{t.movies.length} films</span>
        </div>
        <div className="seg" role="group" aria-label="Show">
          {tabs.map((x) => (
            <button key={x.key} type="button" aria-pressed={x.key === t.key} onClick={() => setK(x.key)}>{x.label}</button>
          ))}
        </div>
      </div>
      <MovieGrid movies={t.movies} rail />
      <p className="more-l"><Link className="more" href={t.more}>See all <Icon name="arrow" /></Link></p>
    </section>
  );
}
