import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getLists, getMovieBySlug } from '@/lib/data';
import { firstSentences, runtime, statusText } from '@/lib/format';
import { Art } from '@/components/Art';
import { Cta } from '@/components/Blocks';
import { Modal } from '@/components/Modal';
import { Badge, Pulse, SaveButton } from '@/components/MovieGrid';
import { Facts, Lifecycle, chipPeople } from '@/components/MovieParts';
import { FilterChips, PosterPane } from '@/components/QuickParts';

type Props = { params: Promise<{ slug: string }> };

/** Quick view: opens over the grid on client navigation; the URL becomes /movie/[slug]. */
export default async function QuickView({ params }: Props) {
  const m = await getMovieBySlug((await params).slug);
  if (!m) notFound();
  const { personByName, today } = await getLists();
  const s = statusText(m, today);
  const released = m.stage !== 'upcoming';
  const people = chipPeople(m);
  const fallback = Object.fromEntries(
    people.map(({ name }) => {
      const p = personByName.get(name.toLowerCase());
      return [name, p ? `/star/${p.slug}` : `/search?q=${encodeURIComponent(name)}`];
    }),
  );
  const rt = runtime(m.runtimeMin).label;
  return (
    <Modal labelledBy="mtitle">
      <PosterPane
        title={m.title}
        trailerId={m.trailerYoutubeId}
        poster={
          <>
            <Art title={m.title} />
            <span className="pmeta">
              {m.certificate && <span className="cert">{m.certificate}</span>}
              {rt && <span>{rt}</span>}
            </span>
          </>
        }
        actions={
          <>
            <Cta m={m} />
            {released && <SaveButton id={m.id} title={m.title} stage={m.stage} className="btn" withLabel />}
            {/* A full page load gives search engines and shared links the complete page. */}
            <a className="btn" href={`/movie/${m.slug}`}>Full details</a>
          </>
        }
      />
      <div className="md">
        <div className="row">
          <Badge stage={m.stage} platform={m.ottPlatform ?? ''} />
          <span className={`st ${s.kind}`}>{s.text}</span>
        </div>
        <h2 id="mtitle">
          {m.title} {m.year && <span className="yr">{m.year}</span>}
        </h2>
        <p className="ml" style={{ whiteSpace: 'normal' }}>
          {m.originalLanguage}
          {m.dubbed ? ' (Tamil dub)' : ''} · {m.genres.join(', ')}
        </p>
        {m.synopsis && <p className="syn clamp">{firstSentences(m.synopsis, 3)}</p>}
        <Lifecycle m={m} />
        <Facts m={m} />
        <FilterChips people={people} fallback={fallback} />
        <div className="pbox">
          <span className="lbl">{released ? 'Audience pulse' : 'FDFS hype'}</span>
          <Pulse id={m.id} released={released} big />
          <p className="voted">Live vote split opens when accounts launch.</p>
        </div>
        <Link className="more" href={`/movie/${m.slug}`} style={{ marginLeft: 0 }} prefetch={false}>
          Cast, crew, box office and sources
        </Link>
      </div>
    </Modal>
  );
}
