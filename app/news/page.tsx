import type { Metadata } from 'next';
import Link from 'next/link';
import { getLists } from '@/lib/data';
import { fmtDate } from '@/lib/format';
import { breadcrumbLd, itemListLd } from '@/lib/site';
import { Art } from '@/components/Art';
import { BoxOfficeMini, Crumbs, NewsCard, PageHead, SectionHead } from '@/components/Blocks';
import { NewsFeed } from '@/components/NewsFeed';
import { JsonLd } from '@/components/JsonLd';

export const revalidate = 3600;
const CRUMBS = [{ name: 'This Week', path: '/' }, { name: 'News', path: '/news' }];

export async function generateMetadata(): Promise<Metadata> {
  const { news } = await getLists();
  return {
    title: 'Tamil Cinema News: Releases, OTT and Box Office Updates',
    description: 'Latest Tamil cinema news: ' + news.slice(0, 3).map((a) => a.title).join('; ') + '.',
    alternates: { canonical: '/news' },
  };
}

export default async function News() {
  const { news, byId, withBo } = await getLists();
  const [lead, ...rest] = news;
  const cats = Array.from(new Set(news.map((a) => a.category))).sort();
  return (
    <div className="wrap">
      <Crumbs items={CRUMBS} />
      <PageHead title="Tamil cinema news" sub="Release dates, OTT premieres and box office updates. Every story is checked against independent sources, and we publish positive, factual news only." />
      <div className="lay">
        <div className="mainc">
          {lead ? (
            <>
              <Link className="lead" href={`/news/${lead.slug}`}>
                <Art title={byId.get(lead.movieId)?.title ?? lead.title} />
                <span className="lb">
                  <small className="cat">Top story · {lead.category}</small>
                  <b>{lead.title}</b>
                  <span className="sum">{lead.summary}</span>
                  <small>{fmtDate(lead.date, true)}</small>
                </span>
              </Link>
              <NewsFeed cats={cats} items={rest.map((a) => ({ cat: a.category, key: a.slug, node: <NewsCard a={a} movie={byId.get(a.movieId)} /> }))} />
            </>
          ) : (
            <p className="note">No verified stories yet today.</p>
          )}
        </div>
        <aside className="side">
          <section className="box">
            <SectionHead title="Box office" />
            <BoxOfficeMini withBo={withBo} />
          </section>
        </aside>
      </div>
      <JsonLd data={[breadcrumbLd(CRUMBS), itemListLd('Tamil cinema news', news.map((a) => ({ name: a.title, path: `/news/${a.slug}` })))]} />
    </div>
  );
}
