'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useSite } from './Providers';

/** Poster pane of the quick view. "Watch Trailer" swaps the poster for the YouTube player. */
export function PosterPane({ poster, trailerId, title, actions }: { poster: React.ReactNode; trailerId: string | null; title: string; actions: React.ReactNode }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="mp">
      <div className="pv">
        {playing && trailerId ? (
          <div className="yt">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(trailerId)}?autoplay=1`}
              title={`${title} trailer`}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          poster
        )}
      </div>
      <div className="pact">
        {actions}
        {trailerId && !playing && (
          <button className="btn" type="button" onClick={() => setPlaying(true)}>Watch Trailer</button>
        )}
      </div>
    </div>
  );
}

/** Cast chips in the quick view filter the grid underneath, then close the modal. */
export function FilterChips({ people, fallback }: { people: { name: string; role: string }[]; fallback: Record<string, string> }) {
  const { setFilters } = useSite();
  const router = useRouter();
  return (
    <div className="chips">
      {people.map(({ name, role }) => (
        <button
          key={name + role}
          type="button"
          className="chip"
          onClick={() => {
            const hasGrid = Array.from(document.querySelectorAll('.grid')).some((g) => !g.closest('.modal'));
            if (hasGrid) {
              setFilters({ person: name });
              router.back();
              window.scrollTo(0, 0);
            } else {
              router.push(fallback[name]);
            }
          }}
        >
          {name}
          {role && <small>{role}</small>}
        </button>
      ))}
    </div>
  );
}
