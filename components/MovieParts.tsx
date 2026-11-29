import Link from 'next/link';
import type { Movie, Person } from '@/types/movie';
import { crewOf, lifecycle, yesNo } from '@/lib/format';

export function Lifecycle({ m }: { m: Movie }) {
  return (
    <ol className="life" aria-label="Release lifecycle">
      {lifecycle(m).map((s) => (
        <li key={s.label} className={s.state}>
          <span className="dot" />
          <small>{s.label}</small>
          <b>{s.value}</b>
        </li>
      ))}
    </ol>
  );
}

export function Facts({ m }: { m: Movie }) {
  const audio = m.audio.length ? m.audio : [m.originalLanguage];
  return (
    <div className="facts">
      <span className="fp"><small>Audio</small> {audio.join(', ')}</span>
      {m.subtitles.length > 0 && <span className="fp"><small>Subs</small> {m.subtitles.join(', ')}</span>}
      <span className="fp"><small>Post-Credit Scene</small> {yesNo(m.postCredit)}</span>
      <span className="fp"><small>Family Friendly</small> {yesNo(m.familyFriendly)}</span>
    </div>
  );
}

export function chipPeople(m: Movie): { name: string; role: string }[] {
  return [...crewOf(m, 'Director').map((n) => ({ name: n, role: 'Director' })), ...m.cast.slice(0, 6).map((c) => ({ name: c.name, role: '' }))];
}

/** On the full movie page, chips go to the star page (or search). */
export function PeopleLinks({ m, personByName }: { m: Movie; personByName: Map<string, Person> }) {
  return (
    <div className="chips">
      {chipPeople(m).map(({ name, role }) => {
        const p = personByName.get(name.toLowerCase());
        return (
          <Link key={name + role} className="chip" href={p ? `/star/${p.slug}` : `/search?q=${encodeURIComponent(name)}`}>
            {name}
            {role && <small>{role}</small>}
          </Link>
        );
      })}
    </div>
  );
}
