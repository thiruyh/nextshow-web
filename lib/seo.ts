import type { Movie } from '@/types/movie';
import { crewOf, firstSentences, fmtDate, isDate, runtime, watchUrl } from './format';
import { absolute } from './site';

export function movieTitle(m: Movie): string {
  return `${m.title} OTT Release Date, Platform, Cast & Review`;
}

export function movieDescription(m: Movie): string {
  const dir = crewOf(m, 'Director').join(', ');
  const when = isDate(m.theatricalDate) ? `in theatres ${fmtDate(m.theatricalDate)}` : 'direct to OTT';
  const lang = m.dubbed ? `${m.originalLanguage} (Tamil dub)` : 'Tamil';
  return (
    `${m.title}${m.year ? ` (${m.year})` : ''} ${lang} ${m.genres.slice(0, 2).join(', ').toLowerCase()}` +
    `${dir ? ` by ${dir}` : ''}: release date (${when})` +
    `${m.ottDate ? `, OTT on ${m.ottPlatform} from ${fmtDate(m.ottDate)}` : ''}, cast, story` +
    `${m.boxOffice.length ? ', box office' : ''}.`
  );
}

export function movieJsonLd(m: Movie) {
  const rt = runtime(m.runtimeMin);
  const w = watchUrl(m);
  const ld: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Movie',
    name: m.title,
    url: absolute(`/movie/${m.slug}`),
    inLanguage: m.originalLanguage,
    genre: m.genres,
    description: firstSentences(m.synopsis, 2) || movieDescription(m),
    director: crewOf(m, 'Director').map((n) => ({ '@type': 'Person', name: n })),
    actor: m.cast.slice(0, 10).map((c) => ({ '@type': 'Person', name: c.name })),
    productionCompany: m.production.map((n) => ({ '@type': 'Organization', name: n })),
  };
  if (m.aka.length) ld.alternateName = m.aka;
  if (isDate(m.theatricalDate)) ld.datePublished = m.theatricalDate;
  if (rt.iso) ld.duration = rt.iso;
  if (m.certificate) ld.contentRating = m.certificate;
  if (m.trailerYoutubeId) ld.trailer = { '@type': 'VideoObject', name: `${m.title} trailer`, embedUrl: `https://www.youtube-nocookie.com/embed/${m.trailerYoutubeId}` };
  if (w)
    ld.potentialAction = {
      '@type': 'WatchAction',
      target: { '@type': 'EntryPoint', urlTemplate: w },
      actionAccessibilityRequirement: { '@type': 'ActionAccessSpecification', category: 'subscription', availabilityStarts: m.ottDate },
    };
  return ld;
}
