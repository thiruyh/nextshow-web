import type { Movie, Stage } from '@/types/movie';
import { movieSlug } from './format';

/** Fields the quick-add form sends. */
export interface DraftInput {
  title: string;
  year?: number | null;
  originalLanguage: string;
  dubbed: boolean;
  stage: Stage;
  theatricalDate?: string;
  ottDate?: string;
  ottPlatform?: string;
  certificate?: string;
  runtimeMin?: number | null;
  genres: string;
  director: string;
  cast: string;
  synopsis?: string;
  sources: string;
}

const list = (s: string | undefined) => (s || '').split(/[,\n]/).map((x) => x.trim()).filter(Boolean);
const date = (s: string | undefined) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null);

export function draftToMovie(d: DraftInput, id: string): Movie {
  return {
    id,
    slug: movieSlug(d.title, d.year),
    title: d.title.trim(),
    aka: [],
    year: d.year || null,
    originalLanguage: d.originalLanguage || 'Tamil',
    dubbed: !!d.dubbed,
    stage: d.stage,
    theatricalDate: date(d.theatricalDate),
    directToOtt: !date(d.theatricalDate) && !!date(d.ottDate),
    ottDate: date(d.ottDate),
    ottPlatform: d.ottPlatform || null,
    ottUrl: null,
    bookingUrl: null,
    audio: [d.originalLanguage || 'Tamil', ...(d.dubbed ? ['Tamil'] : [])].filter((v, i, a) => a.indexOf(v) === i),
    subtitles: [],
    certificate: d.certificate || null,
    runtimeMin: d.runtimeMin || null,
    genres: list(d.genres),
    tagline: null,
    synopsis: (d.synopsis || '').trim(),
    production: [],
    crew: list(d.director).length ? { Director: list(d.director) } : {},
    cast: list(d.cast).map((name) => ({ name })),
    songs: [],
    trailerYoutubeId: null,
    criticsPraise: null,
    highlights: [],
    boxOffice: [],
    sources: list(d.sources),
    postCredit: null,
    familyFriendly: null,
    expectedOttWindowDays: null,
    tvChannel: null,
    tvPremiereDate: null,
    factCheck: 'Draft: awaiting verification',
    verified: false,
  };
}

/** Returns a list of problems; empty means the draft can be queued. */
export function validateDraft(d: Partial<DraftInput>): string[] {
  const e: string[] = [];
  if (!d.title?.trim()) e.push('Title is required.');
  if (!['upcoming', 'in_theatres', 'on_ott'].includes(d.stage as string)) e.push('Choose a stage.');
  if (d.stage === 'on_ott' && (!date(d.ottDate) || !d.ottPlatform)) e.push('Streaming films need an OTT date and platform.');
  if (d.stage !== 'on_ott' && !date(d.theatricalDate)) e.push('Theatrical films need a release date.');
  if (list(d.sources).length < 2) e.push('Add at least two independent source links.');
  if (list(d.sources).some((u) => !/^https:\/\//.test(u))) e.push('Source links must start with https://');
  if (d.originalLanguage && d.originalLanguage !== 'Tamil' && !d.dubbed) e.push('Non-Tamil films are in scope only as Tamil dubs.');
  return e;
}
