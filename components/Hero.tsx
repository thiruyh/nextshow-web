'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Art } from './Art';
import { Icon } from './Icon';
import { SaveButton } from './MovieGrid';
import type { CardData } from '@/lib/view';

export type Slide = {
  id: string;
  slug: string;
  title: string;
  stage: CardData['stage'];
  flag: string;
  meta: string[];
  cert: string | null;
  blurb: string;
  cta: { href: string; label: string; icon: 'play' | 'ticket'; external: boolean } | null;
};

/**
 * Home feature carousel. The background, monogram and copy sit on separate layers
 * that drift with the pointer, which gives the 3D depth without any WebGL.
 */
export function Hero({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const paused = useRef(false);
  const ref = useRef<HTMLElement>(null);
  const n = slides.length;

  useEffect(() => {
    if (n < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => {
      if (!paused.current && document.visibilityState === 'visible') setI((x) => (x + 1) % n);
    }, 7000);
    return () => clearInterval(t);
  }, [n]);

  const move = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--px', (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
    el.style.setProperty('--py', (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
  }, []);
  const leave = useCallback((e: React.PointerEvent<HTMLElement>) => {
    paused.current = false;
    e.currentTarget.style.setProperty('--px', '0');
    e.currentTarget.style.setProperty('--py', '0');
  }, []);

  if (!n) return null;
  const s = slides[i];
  return (
    <section
      ref={ref}
      className="feature"
      aria-roledescription="carousel"
      aria-label="Featured films"
      onPointerMove={move}
      onPointerEnter={() => (paused.current = true)}
      onPointerLeave={leave}
      onFocus={() => (paused.current = true)}
      onBlur={() => (paused.current = false)}
    >
      <div className="bg" aria-hidden="true">
        <Art key={s.id} title={s.title} showTitle={false} />
      </div>
      <div className="shade" aria-hidden="true" />
      <div className="body" aria-live="polite">
        <span className="flag">{s.flag}</span>
        <h2>
          <Link href={`/movie/${s.slug}`} scroll={false}>{s.title}</Link>
        </h2>
        <div className="meta">
          {s.meta.map((x, k) => (
            <span key={x} style={{ display: 'contents' }}>
              {k > 0 && <span className="dot" aria-hidden="true">•</span>}
              <span>{x}</span>
            </span>
          ))}
          {s.cert && <span className="cert">{s.cert}</span>}
        </div>
        {s.blurb && <p>{s.blurb}</p>}
        <div className="cta">
          {s.cta &&
            (s.cta.external ? (
              <a className="btn pri" href={s.cta.href} target="_blank" rel="noopener">
                <Icon name={s.cta.icon} /> {s.cta.label}
              </a>
            ) : (
              <Link className="btn pri" href={s.cta.href}>
                <Icon name={s.cta.icon} /> {s.cta.label}
              </Link>
            ))}
          <Link className="btn" href={`/movie/${s.slug}`} scroll={false}>
            Details <Icon name="arrow" />
          </Link>
          <SaveButton id={s.id} title={s.title} stage={s.stage} className="btn" withLabel />
        </div>
      </div>
      {n > 1 && (
        <div className="dots" role="group" aria-label="Choose featured film">
          {slides.map((x, k) => (
            <button key={x.id} type="button" aria-label={x.title} aria-current={k === i} onClick={() => setI(k)} />
          ))}
        </div>
      )}
    </section>
  );
}
