import type { Movie, BoxOfficeFigure } from '@/types/movie';

/** Pure helpers shared by server and client components. */

export function slugify(s: string): string {
  return (
    String(s)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'x'
  );
}

export function movieSlug(title: string, year?: number | null): string {
  return slugify(title) + (year ? `-${year}` : '');
}

/** "Today" as a YYYY-MM-DD string in India time. NEXTSHOW_TODAY pins it for tests. */
export function todayISO(): string {
  const pinned = process.env.NEXTSHOW_TODAY;
  if (pinned && /^\d{4}-\d{2}-\d{2}$/.test(pinned)) return pinned;
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
}

function parse(d: string | null | undefined): Date | null {
  if (!d || !/^\d{4}-\d{2}-\d{2}/.test(d)) return null;
  const [y, m, day] = d.slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, day));
}

export function isDate(d: string | null | undefined): d is string {
  return parse(d) !== null;
}

/** Whole days from today to d (negative = past). */
export function daysFrom(d: string | null | undefined, today = todayISO()): number | null {
  const a = parse(d);
  const b = parse(today);
  if (!a || !b) return null;
  return Math.round((a.getTime() - b.getTime()) / 86400000);
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** 6 Nov 2026, or Fri, 6 Nov 2026 when long. */
export function fmtDate(d: string | null | undefined, long = false): string {
  const x = parse(d);
  if (!x) return '';
  const s = `${x.getUTCDate()} ${MONTHS[x.getUTCMonth()]} ${x.getUTCFullYear()}`;
  return long ? `${DAYS[x.getUTCDay()]}, ${s}` : s;
}

export function relDate(d: string | null | undefined, today = todayISO()): string {
  const n = daysFrom(d, today);
  if (n === null) return '';
  if (n === 0) return 'Today';
  if (n === 1) return 'Tomorrow';
  if (n === -1) return 'Yesterday';
  return n > 0 ? `In ${n} days` : `${-n} days ago`;
}

export function runtime(min: number | null): { label: string; iso: string } {
  if (!min) return { label: '', iso: '' };
  return { label: `${Math.floor(min / 60)}h ${min % 60}m`, iso: `PT${Math.floor(min / 60)}H${min % 60}M` };
}

export function andList(xs: string[]): string {
  const a = xs.filter(Boolean);
  if (a.length <= 1) return a[0] ?? '';
  return `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`;
}

export function firstSentences(s: string | null | undefined, n = 2): string {
  return (s || '').split(/(?<=[.!?])\s+/).slice(0, n).join(' ');
}

export function domain(u: string): string {
  try {
    return new URL(u).hostname.replace(/^www\./, '');
  } catch {
    return u;
  }
}

export function initials(name: string): string {
  return name
    .replace(/[^A-Za-z ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

export function monogram(title: string): string {
  return (title.replace(/[^A-Za-z0-9]/g, '')[0] || '?').toUpperCase();
}

/** Deterministic duotone background for title art (no poster images are licensed yet). */
const DUO: [string, string][] = [
  ['#FF7A1A', '#7A1030'], ['#5B5BF0', '#0B3A6E'], ['#F0508C', '#4A1780'], ['#F2B033', '#8A3B0B'],
  ['#22B8CF', '#173E8C'], ['#E5484D', '#4C0F1A'], ['#9B6BFF', '#2B145E'], ['#16A394', '#0D3B40'],
  ['#FF6F61', '#5E1F7A'], ['#3E8BFF', '#3A1458'],
];
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
export function artBackground(title: string): string {
  const [a, b] = DUO[hash(title) % DUO.length];
  return `radial-gradient(120% 90% at 85% 0%,${a}E6,transparent 60%),radial-gradient(90% 80% at 0% 100%,${b},transparent 70%),linear-gradient(150deg,${b},#06060B)`;
}
export function avatarBackground(name: string): string {
  const [a, b] = DUO[hash(name) % DUO.length];
  return `linear-gradient(140deg,${a},${b})`;
}

// ---------- movie helpers ----------

export const PLATFORMS = ['Netflix', 'Prime Video', 'JioHotstar', 'Sun NXT', 'ZEE5', 'SonyLIV', 'Aha Tamil', 'Tentkotta'] as const;

export const OTT_SLUG: Record<string, string> = {
  Netflix: 'netflix-tamil',
  'Prime Video': 'prime-video-tamil',
  JioHotstar: 'jiohotstar-tamil',
  'Sun NXT': 'sun-nxt',
  ZEE5: 'zee5-tamil',
  SonyLIV: 'sonyliv-tamil',
  'Aha Tamil': 'aha-tamil',
  Tentkotta: 'tentkotta',
};

/** Platform home pages, used until a film has its own deep link (ottUrl). */
const PLATFORM_HOME: Record<string, string> = {
  Netflix: 'https://www.netflix.com/',
  'Prime Video': 'https://www.primevideo.com/',
  JioHotstar: 'https://www.hotstar.com/',
  'Sun NXT': 'https://www.sunnxt.com/',
  ZEE5: 'https://www.zee5.com/',
  SonyLIV: 'https://www.sonyliv.com/',
  'Aha Tamil': 'https://www.aha.video/',
  Tentkotta: 'https://tentkotta.com/',
};

export const BOOKING_FALLBACK = 'https://in.bookmyshow.com/explore/movies-chennai';

export function watchUrl(m: Movie): string | null {
  if (m.stage !== 'on_ott') return null;
  return m.ottUrl || (m.ottPlatform ? PLATFORM_HOME[m.ottPlatform] ?? null : null);
}

export function bookingUrl(m: Movie): string | null {
  return m.stage === 'in_theatres' ? m.bookingUrl || BOOKING_FALLBACK : null;
}

export function crewOf(m: Movie, role: string): string[] {
  return m.crew?.[role] ?? [];
}

/** Language bucket used by the language pill: Tamil, or the original language of a Tamil dub. */
export function langKey(m: Movie): string {
  return m.originalLanguage === 'Tamil' ? 'Tamil' : m.originalLanguage;
}

export type StatusKind = 'live' | 'th' | 'up';

export function statusText(m: Movie, today = todayISO()): { kind: StatusKind; text: string } {
  if (m.stage === 'on_ott') {
    const dub = m.audio.length > 1 || m.dubbed ? ' + Dub' : '';
    return { kind: 'live', text: `Streaming Now • Tamil${dub}` };
  }
  if (m.stage === 'in_theatres') {
    const n = daysFrom(m.ottDate, today);
    if (n !== null && n > 0) return { kind: 'th', text: `In Theatres • OTT in ${n}d (${m.ottPlatform})` };
    return { kind: 'th', text: 'In Theatres • OTT date TBA' };
  }
  if (isDate(m.theatricalDate)) {
    const d = parse(m.theatricalDate)!;
    return { kind: 'up', text: `Releases ${DAYS[d.getUTCDay()]}, ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}` };
  }
  return { kind: 'up', text: 'Release date TBA' };
}

export type Flag = 'weekend' | 'countdown' | 'postcredit';

export function flagsOf(m: Movie, today = todayISO()): Flag[] {
  const f: Flag[] = [];
  const t = daysFrom(m.theatricalDate, today);
  const o = daysFrom(m.ottDate, today);
  if ((t !== null && t >= -10 && t <= 7) || (o !== null && o >= -14 && o <= 0)) f.push('weekend');
  if (o !== null && o > 0) f.push('countdown');
  if (m.postCredit) f.push('postcredit');
  return f;
}

export function metaLine(m: Movie): string {
  return [runtime(m.runtimeMin).label, m.genres[0] ?? '', m.certificate ?? ''].filter(Boolean).join(' · ');
}

export function worldwide(m: Movie): BoxOfficeFigure | null {
  return m.boxOffice.find((b) => /worldwide/i.test(b.territory)) ?? null;
}

export function headlineGross(m: Movie): BoxOfficeFigure | null {
  return worldwide(m) ?? m.boxOffice[0] ?? null;
}

export type LifeStep = { label: string; value: string; state: 'done' | 'next' | 'est' | 'tba' };

/** Theatrical -> OTT -> Satellite TV. An estimate shows only when a confirmed window exists. */
export function lifecycle(m: Movie, today = todayISO()): LifeStep[] {
  const td = m.theatricalDate;
  const theatrical = isDate(td) ? fmtDate(td, true) : m.directToOtt ? 'Direct to OTT' : 'TBA';
  const tdDays = daysFrom(td, today);
  let ott: LifeStep;
  if (m.ottDate) {
    const n = daysFrom(m.ottDate, today) ?? 0;
    ott = { label: 'OTT Drop', value: `${m.ottPlatform} · ${fmtDate(m.ottDate, true)}`, state: n <= 0 ? 'done' : 'next' };
  } else if (m.expectedOttWindowDays && tdDays !== null) {
    ott = { label: 'OTT Drop', value: `Est. ~${Math.max(0, tdDays + m.expectedOttWindowDays)} days`, state: 'est' };
  } else {
    ott = { label: 'OTT Drop', value: 'Not announced', state: 'tba' };
  }
  return [
    { label: 'Theatrical', value: theatrical, state: tdDays !== null ? (tdDays <= 0 ? 'done' : 'next') : m.directToOtt ? 'done' : 'tba' },
    ott,
    {
      label: 'Satellite TV',
      value: m.tvChannel ? `${m.tvChannel} · ${m.tvPremiereDate ? fmtDate(m.tvPremiereDate, true) : 'Date TBA'}` : 'Not announced',
      state: m.tvChannel ? 'done' : 'tba',
    },
  ];
}

export function yesNo(v: boolean | null | undefined): string {
  return v == null ? 'Not confirmed' : v ? 'Yes' : 'No';
}

// ---------- positive-only content guards ----------

const NEG = /felt|criticis|weak|drag|predictable|over the top|flaw|mixed/i;
/** Keep only the praising sentences of a critics summary. */
export function praiseOnly(s: string | null | undefined): string {
  if (!s) return '';
  return s
    .split(/(?<=\.)\s+/)
    .filter((x) => !/^(Some|A few|Others?|However|But)\b/i.test(x) && !NEG.test(x))
    .join(' ');
}

/** Drop anything that reads as rumour. */
export function noRumours(xs: string[]): string[] {
  return xs.filter((x) => !/reportedly|rumou?r|alleged/i.test(x));
}
