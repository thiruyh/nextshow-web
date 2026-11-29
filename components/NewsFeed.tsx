'use client';

import { useState } from 'react';

export function NewsFeed({ cats, items }: { cats: string[]; items: { cat: string; key: string; node: React.ReactNode }[] }) {
  const [cat, setCat] = useState('');
  return (
    <>
      <div className="sc nchips" role="group" aria-label="Filter news">
        <button type="button" className="pill" aria-pressed={cat === ''} onClick={() => setCat('')}>All news</button>
        {cats.map((c) => (
          <button key={c} type="button" className="pill" aria-pressed={cat === c} onClick={() => setCat(cat === c ? '' : c)}>{c}</button>
        ))}
      </div>
      <div className="ncards nfeed">
        {items.filter((i) => !cat || i.cat === cat).map((i) => (
          <div key={i.key} style={{ display: 'contents' }}>{i.node}</div>
        ))}
      </div>
    </>
  );
}
