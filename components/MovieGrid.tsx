'use client';

import Link from 'next/link';
import type { CardData } from '@/lib/view';
import { Art } from './Art';
import { Icon } from './Icon';
import { useSite } from './Providers';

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
  return (
    <article className="card">
      <div className="pw">
        <Link className="poster" href={href} scroll={false} aria-label={`${m.title}: quick view`}>
          <Art title={m.title} />
        </Link>
        <Badge stage={m.stage} platform={m.platform} />
        <SaveButton id={m.id} title={m.title} stage={m.stage} />
      </div>
      <div className="cb">
        <span className={`st ${m.status.kind}`}>{m.status.text}</span>
        <h3>
          <Link href={href} scroll={false}>{m.title}</Link>
        </h3>
        <p className="ml">{m.meta}</p>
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
export function MovieGrid({ movies, empty = 'Nothing matches these filters yet.', filterable = true }: { movies: CardData[]; empty?: string; filterable?: boolean }) {
  const { filters, lang } = useSite();
  const shown = filterable ? movies.filter((m) => matches(m, filters, lang)) : movies;
  return (
    <>
      <div className="grid">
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
