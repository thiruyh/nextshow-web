import type { Movie } from '@/types/movie';
import { flagsOf, langKey, metaLine, statusText, crewOf, todayISO, type Flag, type StatusKind } from './format';

/** The small, serialisable slice of a Movie that client cards need. */
export interface CardData {
  id: string;
  slug: string;
  title: string;
  stage: Movie['stage'];
  platform: string;
  lang: string;
  flags: Flag[];
  people: string[];
  status: { kind: StatusKind; text: string };
  meta: string;
  genres: string[];
  director: string;
  cast: string;
}

export function toCard(m: Movie, today = todayISO()): CardData {
  return {
    id: m.id,
    slug: m.slug,
    title: m.title,
    stage: m.stage,
    platform: m.ottPlatform ?? '',
    lang: langKey(m),
    flags: flagsOf(m, today),
    people: [...crewOf(m, 'Director'), ...m.cast.slice(0, 8).map((c) => c.name)].map((n) => n.toLowerCase()),
    status: statusText(m, today),
    meta: metaLine(m),
    genres: m.genres.slice(0, 3),
    director: crewOf(m, 'Director').join(', '),
    cast: m.cast.slice(0, 3).map((c) => c.name).join(', '),
  };
}

export interface SearchItem {
  t: string;
  type: 'Film' | 'Star' | 'News';
  d: string;
  u: string;
  k: string;
  id?: string;
}
