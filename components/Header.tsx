'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { NAV, LANGS } from '@/lib/site';
import type { SearchItem } from '@/lib/view';
import { Icon } from './Icon';
import { useSite } from './Providers';

function section(path: string): string {
  if (path === '/') return '/';
  if (path.startsWith('/streaming-now') || path.startsWith('/ott')) return '/streaming-now';
  if (path.startsWith('/in-theatres')) return '/in-theatres';
  if (path.startsWith('/tv-premieres')) return '/tv-premieres';
  if (path.startsWith('/news')) return '/news';
  return '';
}

export function searchIndex(index: SearchItem[], q: string, limit = 8): SearchItem[] {
  const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return index.filter((it) => words.every((w) => it.k.includes(w))).slice(0, limit);
}

export function Header({ index }: { index: SearchItem[] }) {
  const path = usePathname();
  const active = section(path);
  const { lang, setLang, watchlist, openDialog } = useSite();
  const [sopen, setSopen] = useState(false);
  useEffect(() => {
    if (sopen) document.getElementById('sq')?.focus();
  }, [sopen]);
  useEffect(() => setSopen(false), [path]);
  return (
    <header className={`top${sopen ? ' sopen-on' : ''}`}>
      <div className="wrap">
        <Link className="logo" href="/" aria-label="Next Show home">
          <span className="a" aria-hidden="true">NEXT</span>
          <span className="b" aria-hidden="true">SH<Icon name="play" />W</span>
          <small aria-hidden="true">.ai</small>
        </Link>
        <nav className="tabs" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={active === n.href ? 'page' : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="util">
          <SearchBox index={index} onDone={() => setSopen(false)} />
          <button className="ibtn sopen" type="button" aria-label="Search" onClick={() => setSopen(true)}>
            <Icon name="search" />
          </button>
          <label className="lang">
            <span className="sr">Audio language</span>
            <Icon name="globe" />
            <select aria-label="Audio language" value={lang} onChange={(e) => setLang(e.target.value)}>
              {LANGS.map((l) => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
          </label>
          <button className="ibtn wl" type="button" onClick={() => openDialog('watchlist')} aria-label={`Watchlist, ${watchlist.length} saved`}>
            <Icon name="bookmark" />
            {watchlist.length > 0 && <span className="cnt">{watchlist.length}</span>}
          </button>
          <button className="login" type="button" onClick={() => openDialog('login')}>
            <Icon name="user" />
            <span>Login</span>
          </button>
        </div>
      </div>
    </header>
  );
}

function SearchBox({ index, onDone }: { index: SearchItem[]; onDone: () => void }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState(0);
  const results = useMemo(() => searchIndex(index, q), [index, q]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable;
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        input.current?.focus();
        input.current?.select();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const go = (u: string) => {
    setOpen(false);
    setQ('');
    input.current?.blur();
    router.push(u);
  };

  return (
    <form
      className="search"
      role="search"
      action="/search"
      onSubmit={(e) => {
        e.preventDefault();
        if (results[sel]) go(results[sel].u);
        else if (q.trim()) go(`/search?q=${encodeURIComponent(q.trim())}`);
      }}
    >
      <label className="sr" htmlFor="sq">Search movies, actors or directors</label>
      <Icon name="search" />
      <input
        ref={input}
        id="sq"
        name="q"
        type="search"
        placeholder="Search movies, actors, directors"
        autoComplete="off"
        role="combobox"
        aria-controls="sres"
        aria-expanded={open && q.length > 0}
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setSel(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => { setOpen(false); onDone(); }, 150)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, results.length - 1)); }
          if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
          if (e.key === 'Escape') { setOpen(false); input.current?.blur(); }
        }}
      />
      <button className="go" type="submit">SEARCH</button>
      {open && q.trim() && (
        <div className="sres" id="sres" role="listbox">
          {results.length ? (
            results.map((r, i) => (
              <a key={r.u} href={r.u} role="option" aria-selected={i === sel} onMouseDown={(e) => { e.preventDefault(); go(r.u); }}>
                <span>{r.t}</span>
                <small>{r.type} · {r.d}</small>
              </a>
            ))
          ) : (
            <p>No matches yet. Try a film, actor or platform.</p>
          )}
        </div>
      )}
    </form>
  );
}

export function BottomBar() {
  const active = section(usePathname());
  return (
    <nav className="bbar" aria-label="Sections">
      <div className="bb">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} aria-current={active === n.href ? 'page' : undefined}>
            <Icon name={n.icon} />
            <span>{n.short}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
