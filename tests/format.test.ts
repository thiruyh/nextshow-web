import { describe, expect, it } from 'vitest';
import movies from '@/data/movies.json';
import news from '@/data/news.json';
import type { Movie } from '@/types/movie';
import { daysFrom, fmtDate, flagsOf, lifecycle, movieSlug, noRumours, praiseOnly, statusText, watchUrl, yesNo } from '@/lib/format';
import { serializeJsonLd } from '@/lib/site';
import { movieJsonLd, movieTitle } from '@/lib/seo';
import { draftToMovie, validateDraft } from '@/lib/draft';

const all = movies.movies as unknown as Movie[];
const TODAY = '2026-11-29';
const by = (t: string) => all.find((m) => m.title === t)!;

describe('dates', () => {
  it('formats and counts days', () => {
    expect(fmtDate('2026-12-04')).toBe('4 Dec 2026');
    expect(fmtDate('2026-12-04', true)).toBe('Fri, 4 Dec 2026');
    expect(daysFrom('2026-12-04', TODAY)).toBe(5);
    expect(fmtDate('Direct to OTT')).toBe('');
  });
});

describe('status and lifecycle', () => {
  it('describes each stage', () => {
    expect(statusText(by('Train'), TODAY)).toEqual({ kind: 'up', text: 'Releases Fri, Dec 4' });
    expect(statusText(by('Scene'), TODAY).text).toBe('In Theatres • OTT date TBA');
    expect(statusText(by('Haiku'), TODAY).text).toBe('Streaming Now • Tamil + Dub');
  });
  it('never invents an OTT estimate', () => {
    const life = lifecycle(by('Scene'), TODAY);
    expect(life[1]).toMatchObject({ value: 'Not announced', state: 'tba' });
    expect(yesNo(null)).toBe('Not confirmed');
  });
  it('flags this week releases', () => {
    expect(flagsOf(by('Train'), TODAY)).toContain('weekend');
  });
  it('links Watch to the platform', () => {
    expect(watchUrl(by('Haiku'))).toBe('https://www.netflix.com/');
    expect(watchUrl(by('Scene'))).toBeNull();
  });
});

describe('verified seed data', () => {
  it('is Tamil or Tamil-dubbed, with unique IDs and slugs', () => {
    expect(new Set(all.map((m) => m.id)).size).toBe(all.length);
    expect(new Set(all.map((m) => m.slug)).size).toBe(all.length);
    for (const m of all) expect(m.originalLanguage === 'Tamil' || m.dubbed).toBe(true);
  });
  it('has no rumours', () => {
    const text = JSON.stringify(all) + JSON.stringify(news);
    expect(text).not.toMatch(/rumou?red/i);
  });
  it('every article points at a known film', () => {
    const ids = new Set(all.map((m) => m.id));
    for (const a of news) expect(ids.has(a.movieId)).toBe(true);
  });
});

describe('positive-only filters', () => {
  it('drops criticism and rumours', () => {
    expect(praiseOnly('Critics loved the music. Some felt the climax dragged.')).toBe('Critics loved the music.');
    expect(noRumours(['Crossed 100 crore', 'Reportedly in talks'])).toEqual(['Crossed 100 crore']);
  });
});

describe('SEO', () => {
  it('escapes < in JSON-LD', () => {
    const out = serializeJsonLd({ name: '</script><script>alert(1)</script>' });
    expect(out).not.toContain('<');
    expect(JSON.parse(out).name).toBe('</script><script>alert(1)</script>');
  });
  it('builds the movie title and schema', () => {
    const m = by('Jailer 2');
    expect(movieTitle(m)).toBe('Jailer 2 OTT Release Date, Platform, Cast & Review');
    const ld = movieJsonLd(m);
    expect(ld['@type']).toBe('Movie');
    expect(ld.potentialAction).toBeTruthy();
  });
  it('slugs titles', () => {
    expect(movieSlug("I'm Game", 2026)).toBe('i-m-game-2026');
  });
});

describe('admin drafts', () => {
  it('requires two sources and saves as unverified', () => {
    const base = { title: 'Test', stage: 'upcoming' as const, theatricalDate: '2027-01-14', originalLanguage: 'Tamil', dubbed: false, genres: '', director: '', cast: '', sources: 'https://a.com' };
    expect(validateDraft(base)).toContain('Add at least two independent source links.');
    expect(validateDraft({ ...base, sources: 'https://a.com\nhttps://b.com' })).toEqual([]);
    expect(validateDraft({ ...base, originalLanguage: 'Telugu', sources: 'https://a.com\nhttps://b.com' })).toHaveLength(1);
    expect(draftToMovie({ ...base, year: 2027 }, 'X').verified).toBe(false);
  });
});
