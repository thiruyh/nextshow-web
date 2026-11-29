'use client';

import { PLATFORMS, type Flag } from '@/lib/format';
import { useSite } from './Providers';

const TOGGLES: [Flag, string][] = [
  ['weekend', 'Weekend Must-Watch'],
  ['countdown', 'OTT Countdown'],
  ['postcredit', 'Post-Credit Scene'],
];

export function FilterStrip() {
  const { filters, setFilters } = useSite();
  return (
    <div className="strip" role="toolbar" aria-label="Filter by platform">
      <div className="wrap">
        <div className="sc">
          <button type="button" className="pill" aria-pressed={filters.pf === ''} onClick={() => setFilters({ pf: '' })}>All Platforms</button>
          {PLATFORMS.map((p) => (
            <button key={p} type="button" className="pill" aria-pressed={filters.pf === p} onClick={() => setFilters({ pf: filters.pf === p ? '' : p })}>
              {p}
            </button>
          ))}
          <span className="sep" aria-hidden="true" />
          {TOGGLES.map(([f, label]) => (
            <button key={f} type="button" className="pill tg" aria-pressed={filters.flag === f} onClick={() => setFilters({ flag: filters.flag === f ? '' : f })}>
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
