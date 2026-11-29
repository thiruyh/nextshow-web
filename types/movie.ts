/**
 * Data model for Next Show.
 *
 * One movie ID per film: every language version, dub and region shares the same
 * Movie record. Only verified records are shown on the site. Optional fields are
 * `null` (or empty) until the verification agent confirms them, and the UI says
 * "Not announced" or "Not confirmed" instead of guessing.
 */

export type Stage = 'upcoming' | 'in_theatres' | 'on_ott';

export type Platform =
  | 'Netflix'
  | 'Prime Video'
  | 'JioHotstar'
  | 'Sun NXT'
  | 'ZEE5'
  | 'SonyLIV'
  | 'Aha Tamil'
  | 'Tentkotta';

export interface CastMember {
  name: string;
  character?: string;
}

export interface Song {
  title: string;
  singers?: string;
  lyricist?: string;
}

export interface BoxOfficeFigure {
  territory: string;
  kind: 'net' | 'gross' | string;
  crore: number;
  as_of: string;
}

export interface Movie {
  /** Stable ID, e.g. NS-M00001. */
  id: string;
  /** URL slug, e.g. jailer-2-2026. */
  slug: string;
  title: string;
  aka: string[];
  year: number | null;
  originalLanguage: string;
  /** True when the film is a Tamil dub of a film made in another language. */
  dubbed: boolean;
  stage: Stage;
  /** ISO date (YYYY-MM-DD) of the theatrical release, or null. */
  theatricalDate: string | null;
  directToOtt: boolean;
  ottDate: string | null;
  ottPlatform: string | null;
  /** Deep link to the film on the platform. Falls back to the platform home page. */
  ottUrl: string | null;
  bookingUrl: string | null;
  audio: string[];
  subtitles: string[];
  certificate: string | null;
  runtimeMin: number | null;
  genres: string[];
  tagline: string | null;
  synopsis: string;
  production: string[];
  crew: Record<string, string[]>;
  cast: CastMember[];
  songs: Song[];
  trailerYoutubeId: string | null;
  /** Positive critic notes only. */
  criticsPraise: string | null;
  highlights: string[];
  boxOffice: BoxOfficeFigure[];
  sources: string[];
  postCredit: boolean | null;
  familyFriendly: boolean | null;
  /** Only set when a typical window is confirmed; never invented. */
  expectedOttWindowDays: number | null;
  tvChannel: string | null;
  tvPremiereDate: string | null;
  factCheck: string;
  /** False for drafts added in admin; drafts never appear on public pages. */
  verified?: boolean;
}

export interface NewsArticle {
  slug: string;
  title: string;
  /** ISO date. */
  date: string;
  category: string;
  summary: string;
  body: string[];
  movieId: string;
  sources: string[];
}

export interface FilmCredit {
  year?: number;
  title: string;
  role?: string;
  character?: string;
  language?: string;
}

export interface Person {
  id: string;
  slug: string;
  name: string;
  roles?: string;
  summary?: string;
  known_for?: string[];
  awards?: string[];
  debut?: { film?: string; year?: number; role?: string };
  filmography?: FilmCredit[];
  upcoming?: { title: string; role?: string }[];
  nextshow?: { movie: string; role?: string }[];
}

/** Firestore `users` collection. Accounts are not live yet. */
export interface UserDoc {
  uid: string;
  displayName?: string;
  preferredLanguage?: string;
  watchlist: string[];
  notify: string[];
  votes: Record<string, string>;
  createdAt: string;
}

export type Vote = 'blockbuster' | 'onetime' | 'skip' | 'fdfs' | 'ott';
