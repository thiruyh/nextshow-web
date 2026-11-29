'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import type { Flag } from '@/lib/format';
import { Icon } from './Icon';

/**
 * Client state for the whole site: watchlist, votes, language pill and grid filters.
 * Accounts are not live yet, so watchlist and votes live in this browser only
 * (localStorage, wrapped in try/catch so private windows still work).
 */

type Filters = { pf: string; flag: Flag | ''; person: string };
type Mini = { title: string; slug: string; status: string };

type Ctx = {
  watchlist: string[];
  toggleWatch: (id: string) => void;
  votes: Record<string, string>;
  vote: (id: string, v: string) => void;
  lang: string;
  setLang: (l: string) => void;
  filters: Filters;
  setFilters: (f: Partial<Filters>) => void;
  toast: (msg: string) => void;
  openDialog: (d: 'watchlist' | 'login') => void;
  minis: Record<string, Mini>;
};

const C = createContext<Ctx | null>(null);
export const useSite = () => {
  const c = useContext(C);
  if (!c) throw new Error('useSite outside Providers');
  return c;
};

function load<T>(k: string, d: T): T {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : d;
  } catch {
    return d;
  }
}
function save(k: string, v: unknown) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* storage unavailable */
  }
}

export function Providers({ children, minis }: { children: React.ReactNode; minis: Record<string, Mini> }) {
  const [watchlist, setWL] = useState<string[]>([]);
  const [votes, setVotes] = useState<Record<string, string>>({});
  const [lang, setLangS] = useState('');
  const [filters, setF] = useState<Filters>({ pf: '', flag: '', person: '' });
  const [msg, setMsg] = useState('');
  const [dialog, setDialog] = useState<'watchlist' | 'login' | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    setWL(load<string[]>('ns-wl', []).filter((id) => id in minis));
    setVotes(load('ns-votes', {}));
    setLangS(load('ns-lang', ''));
  }, [minis]);

  const toast = useCallback((m: string) => {
    setMsg(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(''), 1800);
  }, []);

  const toggleWatch = useCallback(
    (id: string) =>
      setWL((w) => {
        const on = w.includes(id);
        const next = on ? w.filter((x) => x !== id) : [...w, id];
        save('ns-wl', next);
        toast(on ? 'Removed from watchlist' : 'Saved. Alerts start when accounts launch.');
        return next;
      }),
    [toast],
  );

  const vote = useCallback(
    (id: string, v: string) =>
      setVotes((s) => {
        const next = { ...s, [id]: s[id] === v ? '' : v };
        save('ns-votes', next);
        return next;
      }),
    [],
  );

  const setLang = useCallback((l: string) => {
    setLangS(l);
    save('ns-lang', l);
  }, []);

  const setFilters = useCallback((f: Partial<Filters>) => setF((s) => ({ ...s, ...f })), []);

  const value = useMemo<Ctx>(
    () => ({ watchlist, toggleWatch, votes, vote, lang, setLang, filters, setFilters, toast, openDialog: setDialog, minis }),
    [watchlist, toggleWatch, votes, vote, lang, setLang, filters, setFilters, toast, minis],
  );

  return (
    <C.Provider value={value}>
      {children}
      {dialog && <Dialog kind={dialog} onClose={() => setDialog(null)} />}
      <div className={`toast${msg ? ' on' : ''}`} role="status" aria-live="polite">
        {msg}
      </div>
    </C.Provider>
  );
}

function Dialog({ kind, onClose }: { kind: 'watchlist' | 'login'; onClose: () => void }) {
  const { watchlist, minis } = useSite();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>('button,a')?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.classList.add('lock');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('lock');
      prev?.focus();
    };
  }, [onClose]);
  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="dtitle" ref={ref}>
        <button className="ibtn mx" type="button" onClick={onClose} aria-label="Close">
          <Icon name="x" />
        </button>
        <div className="msg">
          {kind === 'login' ? (
            <>
              <h2 id="dtitle">Accounts are coming soon</h2>
              <p>Sign-in, OTT alerts and the live audience vote open when accounts launch. Your watchlist and votes are saved in this browser until then.</p>
              <button className="btn pri" type="button" onClick={onClose}>OK</button>
            </>
          ) : (
            <>
              <h2 id="dtitle">Your watchlist</h2>
              {watchlist.length ? (
                <ul className="wlist">
                  {watchlist.map((id) => (
                    <li key={id}>
                      <Link href={`/movie/${minis[id].slug}`} onClick={onClose}>
                        {minis[id].title}
                        <small>{minis[id].status}</small>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Nothing saved yet. Tap the bookmark or bell on any film.</p>
              )}
              <p className="fine">Saved in this browser. Alerts start when accounts launch.</p>
            </>
          )}
        </div>
      </div>
    </>
  );
}
