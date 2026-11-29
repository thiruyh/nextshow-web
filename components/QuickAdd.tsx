'use client';

import { useMemo, useState } from 'react';
import { draftToMovie, validateDraft, type DraftInput } from '@/lib/draft';
import { movieSlug } from '@/lib/format';
import { toCard } from '@/lib/view';
import { Icon } from './Icon';
import { MovieCard } from './MovieGrid';

const EMPTY: DraftInput = {
  title: '', year: new Date().getFullYear(), originalLanguage: 'Tamil', dubbed: false, stage: 'upcoming',
  theatricalDate: '', ottDate: '', ottPlatform: '', certificate: '', runtimeMin: null,
  genres: '', director: '', cast: '', synopsis: '', sources: '',
};

export function QuickAdd({ platforms, canSave }: { platforms: string[]; canSave: boolean }) {
  const [open, setOpen] = useState(false);
  const [d, setD] = useState<DraftInput>(EMPTY);
  const [state, setState] = useState<{ busy?: boolean; msg?: string; ok?: boolean }>({});
  const set = <K extends keyof DraftInput>(k: K, v: DraftInput[K]) => setD((s) => ({ ...s, [k]: v }));
  const preview = useMemo(() => toCard(draftToMovie({ ...d, title: d.title || 'Untitled film' }, 'preview')), [d]);
  const problems = validateDraft(d);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (problems.length) return setState({ msg: problems.join(' ') });
    setState({ busy: true });
    try {
      const r = await fetch('/api/admin/movies', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
      const j = await r.json();
      if (!r.ok) return setState({ msg: j.error || `Save failed (${r.status})` });
      setState({ ok: true, msg: `Saved draft ${j.id}. It goes live at /movie/${j.slug} after verification.` });
      setD(EMPTY);
    } catch {
      setState({ msg: 'Network error. Try again.' });
    }
  }

  return (
    <>
      <button className="btn pri" type="button" onClick={() => setOpen(true)} style={{ marginTop: 16 }}>
        <Icon name="plus" /> Quick add a film
      </button>
      {!canSave && <p className="fine">Firestore is not connected yet, so you can preview cards but drafts are not saved.</p>}
      {open && (
        <>
          <div className="scrim" onClick={() => setOpen(false)} />
          <aside className="drawer" role="dialog" aria-modal="true" aria-labelledby="qa-title">
            <div className="dh">
              <h2 id="qa-title">Quick add</h2>
              <button className="ibtn" type="button" onClick={() => setOpen(false)} aria-label="Close"><Icon name="x" /></button>
            </div>
            <div className="dgrid">
              <form className="qa" onSubmit={submit}>
                <label>Title<input required value={d.title} onChange={(e) => set('title', e.target.value)} /></label>
                <p className="fine">Slug: /movie/{movieSlug(d.title || 'untitled', d.year)}</p>
                <div className="two">
                  <label>Year<input type="number" value={d.year ?? ''} onChange={(e) => set('year', Number(e.target.value) || null)} /></label>
                  <label>Stage
                    <select value={d.stage} onChange={(e) => set('stage', e.target.value as DraftInput['stage'])}>
                      <option value="upcoming">Upcoming</option>
                      <option value="in_theatres">In theatres</option>
                      <option value="on_ott">On OTT</option>
                    </select>
                  </label>
                </div>
                <div className="two">
                  <label>Original language
                    <select value={d.originalLanguage} onChange={(e) => set('originalLanguage', e.target.value)}>
                      {['Tamil', 'Malayalam', 'Telugu', 'Kannada', 'Hindi', 'English'].map((l) => <option key={l}>{l}</option>)}
                    </select>
                  </label>
                  <label className="chk1"><input type="checkbox" checked={d.dubbed} onChange={(e) => set('dubbed', e.target.checked)} /> Tamil dub</label>
                </div>
                <div className="two">
                  <label>Theatrical date<input type="date" value={d.theatricalDate} onChange={(e) => set('theatricalDate', e.target.value)} /></label>
                  <label>OTT date<input type="date" value={d.ottDate} onChange={(e) => set('ottDate', e.target.value)} /></label>
                </div>
                <div className="two">
                  <label>OTT platform
                    <select value={d.ottPlatform} onChange={(e) => set('ottPlatform', e.target.value)}>
                      <option value="">Not announced</option>
                      {platforms.map((p) => <option key={p}>{p}</option>)}
                    </select>
                  </label>
                  <label>Certificate<input value={d.certificate} onChange={(e) => set('certificate', e.target.value)} placeholder="U/A" /></label>
                </div>
                <div className="two">
                  <label>Runtime (min)<input type="number" value={d.runtimeMin ?? ''} onChange={(e) => set('runtimeMin', Number(e.target.value) || null)} /></label>
                  <label>Genres<input value={d.genres} onChange={(e) => set('genres', e.target.value)} placeholder="Action, Drama" /></label>
                </div>
                <label>Director<input value={d.director} onChange={(e) => set('director', e.target.value)} /></label>
                <label>Lead cast<input value={d.cast} onChange={(e) => set('cast', e.target.value)} placeholder="Comma separated" /></label>
                <label>Synopsis<textarea rows={3} value={d.synopsis} onChange={(e) => set('synopsis', e.target.value)} /></label>
                <label>Sources (two or more, one per line)<textarea rows={3} value={d.sources} onChange={(e) => set('sources', e.target.value)} placeholder="https://" /></label>
                {problems.length > 0 && <ul className="fine">{problems.map((p) => <li key={p}>{p}</li>)}</ul>}
                <button className="btn pri" type="submit" disabled={state.busy || !canSave}>{state.busy ? 'Saving…' : 'Save as draft'}</button>
                {state.msg && <p className={state.ok ? 'sub' : 'fine'} role="status">{state.msg}</p>}
              </form>
              <div className="qprev">
                <small className="lbl">Live card preview</small>
                <div className="grid one"><MovieCard m={preview} /></div>
              </div>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
