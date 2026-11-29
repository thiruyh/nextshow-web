import 'server-only';
import { cache } from 'react';
import seedMovies from '@/data/movies.json';
import seedPeople from '@/data/people.json';
import seedNews from '@/data/news.json';
import type { Movie, NewsArticle, Person } from '@/types/movie';
import { getDb } from './firestore';
import { headlineGross, todayISO, daysFrom, flagsOf } from './format';

/**
 * Data access. Reads the Firestore `movies`, `news` and `people` collections when
 * Firebase is configured, otherwise the verified seed in data/ (exported from the
 * NextShow verification pipeline). Unverified records are always filtered out.
 */

type Catalog = { asOf: string; movies: Movie[]; news: NewsArticle[]; people: Person[] };

async function fromFirestore(): Promise<Catalog | null> {
  const db = await getDb();
  if (!db) return null;
  const [m, n, p] = await Promise.all([
    db.collection('movies').where('verified', '==', true).get(),
    db.collection('news').get(),
    db.collection('people').get(),
  ]);
  return {
    asOf: todayISO(),
    movies: m.docs.map((d) => d.data() as Movie),
    news: n.docs.map((d) => d.data() as NewsArticle),
    people: p.docs.map((d) => d.data() as Person),
  };
}

export const getCatalog = cache(async (): Promise<Catalog> => {
  let c: Catalog | null = null;
  try {
    c = await fromFirestore();
  } catch (err) {
    console.error('Firestore read failed, using the verified seed instead', err);
  }
  c ??= {
    asOf: seedMovies.asOf,
    movies: seedMovies.movies as unknown as Movie[],
    news: seedNews as unknown as NewsArticle[],
    people: seedPeople as unknown as Person[],
  };
  const movies = c.movies.filter((m) => m.verified !== false);
  const ids = new Set(movies.map((m) => m.id));
  return {
    ...c,
    movies,
    news: c.news.filter((a) => ids.has(a.movieId)).sort((a, b) => b.date.localeCompare(a.date)),
  };
});

export async function getMovies() {
  return (await getCatalog()).movies;
}
export async function getMovieBySlug(slug: string) {
  return (await getMovies()).find((m) => m.slug === slug) ?? null;
}
export async function getNews() {
  return (await getCatalog()).news;
}
export async function getArticle(slug: string) {
  return (await getNews()).find((a) => a.slug === slug) ?? null;
}
export async function getPeople() {
  return (await getCatalog()).people;
}
export async function getPerson(slug: string) {
  return (await getPeople()).find((p) => p.slug === slug) ?? null;
}

/** The lists every page uses. */
export async function getLists() {
  const { movies, news, people, asOf } = await getCatalog();
  const today = todayISO();
  const upcoming = movies.filter((m) => m.stage === 'upcoming').sort((a, b) => (a.theatricalDate ?? '').localeCompare(b.theatricalDate ?? ''));
  const theatres = movies.filter((m) => m.stage === 'in_theatres').sort((a, b) => (b.theatricalDate ?? '').localeCompare(a.theatricalDate ?? ''));
  const ott = movies.filter((m) => m.stage === 'on_ott').sort((a, b) => (b.ottDate ?? '').localeCompare(a.ottDate ?? ''));
  const withBo = movies.filter((m) => m.boxOffice.length).sort((a, b) => headlineGross(b)!.crore - headlineGross(a)!.crore);
  const thisWeek = movies
    .filter((m) => flagsOf(m, today).includes('weekend'))
    .sort((a, b) => Number(a.stage !== 'upcoming') - Number(b.stage !== 'upcoming') || (a.theatricalDate ?? '').localeCompare(b.theatricalDate ?? ''));
  const ottSoon = movies.filter((m) => (daysFrom(m.ottDate, today) ?? 0) > 0).sort((a, b) => (a.ottDate ?? '').localeCompare(b.ottDate ?? ''));
  const byId = new Map(movies.map((m) => [m.id, m]));
  const personByName = new Map(people.map((p) => [p.name.toLowerCase(), p]));
  return { asOf, today, movies, news, people, upcoming, theatres, ott, withBo, thisWeek, ottSoon, byId, personByName };
}
