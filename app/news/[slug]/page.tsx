import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getArticle, getLists, getNews } from '@/lib/data';
import { andList, crewOf, domain, fmtDate, isDate, statusText, worldwide } from '@/lib/format';
import { toCard } from '@/lib/view';
import { absolute, breadcrumbLd, ORG_LD } from '@/lib/site';
import type { Movie, NewsArticle } from '@/types/movie';
import { Crumbs, MovieStrip, NewsCard, SectionHead } from '@/components/Blocks';
import { MovieGrid } from '@/components/MovieGrid';
import { ShareButton } from '@/components/ShareButton';
import { JsonLd } from '@/components/JsonLd';

export const revalidate = 3600;
type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getNews()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await getArticle((await params).slug);
  if (!a) return {};
  return {
    title: a.title,
    description: a.summary,
    alternates: { canonical: `/news/${a.slug}` },
    openGraph: { type: 'article', title: a.title, description: a.summary, publishedTime: a.date },
  };
}

function takeaways(a: NewsArticle, m: Movie): string[] {
  const out = [statusText(m).text];
  if (isDate(m.theatricalDate)) out.push(`Theatrical release: ${fmtDate(m.theatricalDate, true)}`);
  out.push(m.ottDate ? `OTT: ${m.ottPlatform} from ${fmtDate(m.ottDate, true)}` : 'OTT date and platform: not announced yet');
  const dir = crewOf(m, 'Director');
  if (dir.length) out.push(`Director: ${dir.join(', ')}${m.cast.length ? `; cast led by ${andList(m.cast.slice(0, 2).map((c) => c.name))}` : ''}`);
  const w = worldwide(m);
  if (a.category === 'Box office' && w) out.splice(1, 0, `Worldwide gross: ₹${w.crore.toFixed(2)} crore (as of ${fmtDate(w.as_of)})`);
  return out.slice(0, 5);
}

export default async function Article({ params }: Props) {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) notFound();
  const { news, byId, today, thisWeek, upcoming, ott } = await getLists();
  const m = byId.get(a.movieId)!;
  const path = `/news/${a.slug}`;
  const related = [...news.filter((x) => x !== a && x.movieId === m.id).slice(0, 2), ...news.filter((x) => x.movieId !== m.id).slice(0, 4)].slice(0, 4);
  const trending = (thisWeek.length ? thisWeek : [...upcoming, ...ott]).slice(0, 5);
  const crumbs = [{ name: 'This Week', path: '/' }, { name: 'News', path: '/news' }, { name: a.title, path }];
  return (
    <div className="wrap">
      <Crumbs items={crumbs} />
      <article className="reader">
        <small className="cat">{a.category}</small>
        <h1>{a.title}</h1>
        <p className="byline">
          <time dateTime={a.date}>{fmtDate(a.date, true)}</time> · NextShow Desk
        </p>
        <ul className="take">
          {takeaways(a, m).map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <MovieStrip m={m} />
        <div className="prose">
          <p className="standfirst">{a.summary}</p>
          {a.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        {a.sources.length > 0 && (
          <div className="srcs">
            <b>Sources checked</b>
            <ol>
              {a.sources.slice(0, 8).map((u) => (
                <li key={u}>
                  <a href={u} rel="nofollow noopener" target="_blank">{domain(u)}</a>
                </li>
              ))}
            </ol>
          </div>
        )}
        <ShareButton url={absolute(path)} title={a.title} />
        {related.length ? (
          <section>
            <SectionHead title="More news" />
            <div className="ncards">
              {related.map((x) => (
                <NewsCard key={x.slug} a={x} movie={byId.get(x.movieId)} />
              ))}
            </div>
          </section>
        ) : (
          <section>
            <SectionHead title="Trending This Friday" />
            <MovieGrid movies={trending.map((x) => toCard(x, today))} filterable={false} />
          </section>
        )}
      </article>
      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          {
            '@context': 'https://schema.org',
            '@type': 'NewsArticle',
            headline: a.title.slice(0, 110),
            description: a.summary,
            datePublished: a.date,
            dateModified: today,
            mainEntityOfPage: absolute(path),
            inLanguage: 'en-IN',
            author: { '@type': 'Organization', name: 'NextShow Desk', url: absolute('/') },
            publisher: ORG_LD,
            about: { '@type': 'Movie', name: m.title, url: absolute(`/movie/${m.slug}`) },
            articleSection: a.category,
          },
        ]}
      />
    </div>
  );
}
