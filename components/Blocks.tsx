import Link from 'next/link';
import type { Movie, NewsArticle } from '@/types/movie';
import { fmtDate, headlineGross, relDate, statusText, metaLine, watchUrl, bookingUrl } from '@/lib/format';
import { Art } from './Art';
import { Icon } from './Icon';
import { SaveButton } from './MovieGrid';

export function SectionHead({ title, sub, more, as: H = 'h2', id }: { title: string; sub?: string; more?: string; as?: 'h1' | 'h2'; id?: string }) {
  return (
    <div className="sh" id={id}>
      <H>{title}</H>
      {sub && <span className="sub">{sub}</span>}
      {more && (
        <Link className="more" href={more}>
          See all <Icon name="arrow" />
        </Link>
      )}
    </div>
  );
}

export function PageHead({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="ph">
      <h1>{title}</h1>
      <p>{sub}</p>
    </div>
  );
}

export function Crumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      {items.map((it, i) =>
        i === items.length - 1 ? (
          <span key={it.path} aria-current="page">{it.name}</span>
        ) : (
          <span key={it.path} style={{ display: 'contents' }}>
            <Link href={it.path}>{it.name}</Link>
            <span aria-hidden="true">/</span>
          </span>
        ),
      )}
    </nav>
  );
}

export function NewsList({ news, byId, n = 6 }: { news: NewsArticle[]; byId: Map<string, Movie>; n?: number }) {
  return (
    <ul className="nlist">
      {news.slice(0, n).map((a) => (
        <li key={a.slug}>
          <Link href={`/news/${a.slug}`}>
            <span className="nt"><Art title={byId.get(a.movieId)?.title ?? a.title} showTitle={false} /></span>
            <span>
              <b>{a.title}</b>
              <small>{a.category} · {relDate(a.date)}</small>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function BoxOfficeMini({ withBo, n = 5 }: { withBo: Movie[]; n?: number }) {
  if (!withBo.length) return null;
  const top = headlineGross(withBo[0])!.crore;
  const asOf = withBo.map((m) => headlineGross(m)!.as_of).sort().pop();
  return (
    <>
      <ol className="bo">
        {withBo.slice(0, n).map((m, i) => {
          const g = headlineGross(m)!;
          return (
            <li key={m.id}>
              <Link href={`/movie/${m.slug}`}>
                <span className="rk">{i + 1}</span>
                <span className="bn">
                  {m.title}
                  <i style={{ width: `${Math.max(6, (g.crore / top) * 100).toFixed(0)}%` }} />
                </span>
                <b>₹{g.crore.toFixed(0)} cr</b>
              </Link>
            </li>
          );
        })}
      </ol>
      <p className="fine">Worldwide gross where available, else Tamil version net. As of {fmtDate(asOf)}.</p>
    </>
  );
}

export function SideRail({ news, byId, withBo, showNews = true }: { news: NewsArticle[]; byId: Map<string, Movie>; withBo: Movie[]; showNews?: boolean }) {
  return (
    <aside className="side">
      {showNews && news.length > 0 && (
        <section className="box">
          <SectionHead title="Latest news" more="/news" />
          <NewsList news={news} byId={byId} />
        </section>
      )}
      {withBo.length > 0 && (
        <section className="box">
          <SectionHead title="Box office" />
          <BoxOfficeMini withBo={withBo} />
        </section>
      )}
    </aside>
  );
}

export function NewsCard({ a, movie }: { a: NewsArticle; movie?: Movie }) {
  return (
    <Link className="ncard" href={`/news/${a.slug}`}>
      <span className="nt"><Art title={movie?.title ?? a.title} showTitle={false} /></span>
      <span className="nb">
        <small className="cat">{a.category}</small>
        <b>{a.title}</b>
        <span className="sum">{a.summary}</span>
        <small>{fmtDate(a.date, true)}</small>
      </span>
    </Link>
  );
}

export function Cta({ m, withIcon = true }: { m: Movie; withIcon?: boolean }) {
  const w = watchUrl(m);
  if (w)
    return (
      <a className="btn pri" href={w} target="_blank" rel="noopener">
        {withIcon && <Icon name="play" />} Watch on {m.ottPlatform}
      </a>
    );
  const b = bookingUrl(m);
  if (b)
    return (
      <a className="btn pri" href={b} target="_blank" rel="noopener">
        {withIcon && <Icon name="ticket" />} Book Tickets
      </a>
    );
  return <SaveButton id={m.id} title={m.title} stage={m.stage} className="btn pri" withLabel />;
}

/** Linked movie card used inside news articles. */
export function MovieStrip({ m }: { m: Movie }) {
  const s = statusText(m);
  return (
    <div className="mstrip">
      <Link className="ms-p" href={`/movie/${m.slug}`} scroll={false}>
        <Art title={m.title} showTitle={false} />
      </Link>
      <div className="ms-b">
        <Link href={`/movie/${m.slug}`} scroll={false}>
          <b>{m.title}</b>
        </Link>
        <span className={`st ${s.kind}`}>{s.text}</span>
        <small>{metaLine(m)}</small>
      </div>
      <div className="ms-a">
        <Cta m={m} />
        <SaveButton id={m.id} title={m.title} stage={m.stage} className="save inl" />
      </div>
    </div>
  );
}
