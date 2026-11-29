'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { CardData } from '@/lib/view';
import { MovieCard } from './MovieGrid';

/** Full search page: films as cards; people and news come from the header search. */
export function SearchResults({ initial, cards }: { initial: string; cards: CardData[] }) {
  const [q, setQ] = useState(initial);
  const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const hits = useMemo(
    () => (words.length ? cards.filter((c) => words.every((w) => [c.title, c.platform, c.meta, c.status.text, ...c.people].join(' ').toLowerCase().includes(w))) : []),
    [cards, words.join(' ')], // eslint-disable-line react-hooks/exhaustive-deps
  );
  return (
    <>
      <form className="bigsearch" role="search" onSubmit={(e) => e.preventDefault()}>
        <label className="sr" htmlFor="q">Search</label>
        <input id="q" name="q" type="search" placeholder="Try Jailer 2, Suriya or Netflix" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
      </form>
      <p className="sub" role="status">
        {words.length ? `${hits.length} film${hits.length === 1 ? '' : 's'} for “${q.trim()}”` : 'Start typing to search.'}
      </p>
      {hits.length > 0 && (
        <div className="grid">
          {hits.map((c) => <MovieCard key={c.id} m={c} />)}
        </div>
      )}
      {words.length > 0 && hits.length === 0 && (
        <p className="note">No films match yet. Browse <Link href="/streaming-now">Streaming Now</Link> or <Link href="/in-theatres">In Theatres</Link>.</p>
      )}
    </>
  );
}
