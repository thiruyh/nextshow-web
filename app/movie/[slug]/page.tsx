import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getLists, getMovieBySlug, getMovies } from '@/lib/data';
import { avatarBackground, bookingUrl, domain, fmtDate, isDate, watchUrl, initials, noRumours, praiseOnly, runtime, statusText } from '@/lib/format';
import { toCard } from '@/lib/view';
import { absolute, breadcrumbLd } from '@/lib/site';
import { movieDescription, movieJsonLd, movieTitle } from '@/lib/seo';
import { Art } from '@/components/Art';
import { Icon } from '@/components/Icon';
import { TiltBox } from '@/components/TiltBox';
import { Crumbs, Cta, NewsList, SectionHead } from '@/components/Blocks';
import { Badge, MovieGrid, Pulse, SaveButton } from '@/components/MovieGrid';
import { Facts, Lifecycle, PeopleLinks } from '@/components/MovieParts';
import { ShareButton } from '@/components/ShareButton';
import { Trailer } from '@/components/Trailer';
import { JsonLd } from '@/components/JsonLd';

export const revalidate = 3600;
type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getMovies()).map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = await getMovieBySlug((await params).slug);
  if (!m) return {};
  const title = movieTitle(m);
  const description = movieDescription(m);
  return {
    title,
    description,
    alternates: { canonical: `/movie/${m.slug}` },
    openGraph: { type: 'video.movie', title, description, url: `/movie/${m.slug}` },
    twitter: { title, description },
  };
}

export default async function MoviePage({ params }: Props) {
  const { slug } = await params;
  const m = await getMovieBySlug(slug);
  if (!m) notFound();
  const { news, byId, personByName, upcoming, theatres, ott, today } = await getLists();
  const path = `/movie/${m.slug}`;
  const s = statusText(m, today);
  const rt = runtime(m.runtimeMin).label;
  const released = m.stage !== 'upcoming';
  const hl = noRumours(m.highlights);
  const praise = praiseOnly(m.criticsPraise);
  const mine = news.filter((a) => a.movieId === m.id);
  const pool = [...upcoming, ...theatres, ...ott].filter((x) => x.id !== m.id);
  const similar = [...pool.filter((x) => x.stage === m.stage), ...pool.filter((x) => x.stage !== m.stage)].slice(0, 5);
  const section = m.stage === 'on_ott' ? { name: 'Streaming Now', path: '/streaming-now' } : { name: 'In Theatres', path: '/in-theatres' };
  const crumbs = [{ name: 'This Week', path: '/' }, section, { name: m.title, path }];
  return (
    <div className="wrap">
      <Crumbs items={crumbs} />
      <div className="mhero">
      <div className="bg" aria-hidden="true"><Art title={m.title} showTitle={false} /></div>
      <div className="shade" aria-hidden="true" />
      <div className="mv">
        <div className="mvp">
          <TiltBox><Art title={m.title} /></TiltBox>
        </div>
        <div className="mvd">
          <div className="row">
            <Badge stage={m.stage} platform={m.ottPlatform ?? ''} />
            <span className={`st ${s.kind}`}>{s.text}</span>
          </div>
          <h1>
            {m.title} {m.year && <span className="yr">({m.year})</span>}
          </h1>
          {m.aka.length > 0 && <p className="aka">Also known as {m.aka.join(', ')}</p>}
          <p className="ml">{[rt, m.genres.join(', '), m.certificate ?? '', m.originalLanguage].filter(Boolean).join(' · ')}</p>
          <div className="acts">
            <Cta m={m} />
            {released && <SaveButton id={m.id} title={m.title} stage={m.stage} className="btn" withLabel />}
            <ShareButton url={absolute(path)} title={m.title} />
          </div>
          {m.trailerYoutubeId && <Trailer id={m.trailerYoutubeId} title={m.title} />}
          <Lifecycle m={m} />
          <Facts m={m} />
          <PeopleLinks m={m} personByName={personByName} />
          <div className="pbox">
            <span className="lbl">{released ? 'Audience pulse' : 'FDFS hype'}</span>
            <Pulse id={m.id} released={released} big />
            <p className="voted">Live vote split opens when accounts launch.</p>
          </div>
          <p className="syn">{m.synopsis || 'Story details will be added once confirmed.'}</p>
        </div>
      </div>
      </div>
      <div className="where">
        <div className="wc glass">
          <span className="wi"><Icon name="ticket" /></span>
          <span>
            <span className="l">In theatres</span>
            <span className="v">{isDate(m.theatricalDate) ? fmtDate(m.theatricalDate, true) : m.directToOtt ? 'Direct to OTT' : 'Date not announced'}</span>
            {bookingUrl(m) && <a className="x" href={bookingUrl(m)!} target="_blank" rel="noopener">Book on BookMyShow</a>}
          </span>
        </div>
        <div className="wc glass">
          <span className="wi"><Icon name="tv" /></span>
          <span>
            <span className="l">On OTT</span>
            <span className="v">{m.ottPlatform && m.ottDate ? `${m.ottPlatform} · ${fmtDate(m.ottDate, true)}` : m.ottPlatform ? m.ottPlatform : 'Not announced'}</span>
            {watchUrl(m) && <a className="x" href={watchUrl(m)!} target="_blank" rel="noopener">Watch on {m.ottPlatform}</a>}
          </span>
        </div>
      </div>
      <div className="lay">
        <div className="mainc">
          {hl.length > 0 && (
            <section>
              <SectionHead title="Highlights" />
              <ul className="hl">{hl.map((h) => <li key={h}>{h}</li>)}</ul>
            </section>
          )}
          {m.cast.length > 0 && (
            <section id="cast">
              <SectionHead title="Cast" />
              <div className="cast">
                {m.cast.map((c) => {
                  const p = personByName.get(c.name.toLowerCase());
                  const inner = (
                    <>
                      <span className="av" style={{ background: avatarBackground(c.name) }}>{initials(c.name)}</span>
                      <span><b>{c.name}</b><small>{c.character || 'Cast'}</small></span>
                    </>
                  );
                  return p ? <Link key={c.name} className="pc" href={`/star/${p.slug}`}>{inner}</Link> : <div key={c.name} className="pc">{inner}</div>;
                })}
              </div>
            </section>
          )}
          {(Object.keys(m.crew).length > 0 || m.production.length > 0) && (
            <section>
              <SectionHead title="Crew" />
              <dl className="kv box">
                {Object.entries(m.crew).filter(([, ns]) => ns.length).map(([role, ns]) => (
                  <div key={role} style={{ display: 'contents' }}>
                    <dt>{role}</dt>
                    <dd>
                      {ns.map((n, i) => {
                        const p = personByName.get(n.toLowerCase());
                        return (
                          <span key={n}>
                            {i > 0 && ', '}
                            {p ? <Link href={`/star/${p.slug}`}>{n}</Link> : n}
                          </span>
                        );
                      })}
                    </dd>
                  </div>
                ))}
                {m.production.length > 0 && (<><dt>Production</dt><dd>{m.production.join(', ')}</dd></>)}
              </dl>
            </section>
          )}
          {m.boxOffice.length > 0 && (
            <section id="box-office">
              <SectionHead title="Box office" />
              <div className="tiles">
                {m.boxOffice.map((b) => (
                  <div key={b.territory} className="box">
                    <small>{b.territory}</small>
                    <b>₹{b.crore.toFixed(2)} cr</b>
                    <small>{b.kind} · as of {fmtDate(b.as_of)}</small>
                  </div>
                ))}
              </div>
            </section>
          )}
          {praise && (
            <section>
              <SectionHead title="What critics liked" />
              <blockquote className="box q">{praise}</blockquote>
            </section>
          )}
          {m.songs.length > 0 && (
            <section>
              <SectionHead title="Songs" />
              <ul className="list box">
                {m.songs.map((sg) => <li key={sg.title}><b>{sg.title}</b><span>{sg.singers}</span></li>)}
              </ul>
            </section>
          )}
          <section>
            <SectionHead title="More like this" />
            <MovieGrid movies={similar.map((x) => toCard(x, today))} filterable={false} />
          </section>
        </div>
        <aside className="side">
          {mine.length > 0 && (
            <section className="box">
              <SectionHead title="News" />
              <NewsList news={mine} byId={byId} />
            </section>
          )}
          <section className="box">
            <h2>Fact checked</h2>
            <ul className="chk">
              <li>Release dates confirmed by two or more outlets</li>
              <li>One movie ID for every language version</li>
              {/pending/i.test(m.factCheck) && <li>A few minor details are still being checked</li>}
            </ul>
            {m.sources.length > 0 && (
              <details>
                <summary>See all {m.sources.length} sources</summary>
                <ol className="src">
                  {m.sources.map((u) => <li key={u}><a href={u} rel="nofollow noopener" target="_blank">{domain(u)}</a></li>)}
                </ol>
              </details>
            )}
            <dl className="kv">
              <dt>Movie ID</dt><dd>{m.id}</dd>
              {m.audio.length > 0 && (<><dt>Audio</dt><dd>{m.audio.join(', ')}</dd></>)}
              {rt && (<><dt>Runtime</dt><dd>{rt}</dd></>)}
              {m.certificate && (<><dt>Certificate</dt><dd>{m.certificate}</dd></>)}
            </dl>
          </section>
        </aside>
      </div>
      <JsonLd data={[breadcrumbLd(crumbs), movieJsonLd(m)]} />
    </div>
  );
}
