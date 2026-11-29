export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://nextshow.ai').replace(/\/+$/, '');
export const SITE_NAME = 'Next Show';
export const ORG_NAME = 'NextShow.ai';

export const absolute = (path: string) => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;

export const NAV = [
  { href: '/', label: 'This Week', short: 'This Week', icon: 'cal' },
  { href: '/streaming-now', label: 'Streaming Now', short: 'Streaming', icon: 'tv' },
  { href: '/in-theatres', label: 'In Theatres', short: 'Theatres', icon: 'ticket' },
  { href: '/tv-premieres', label: 'TV Premieres', short: 'TV', icon: 'film' },
  { href: '/news', label: 'News', short: 'News', icon: 'news' },
] as const;

export const LANGS = [
  { value: '', label: 'All' },
  { value: 'Tamil', label: 'Tamil' },
  { value: 'Malayalam', label: 'Malayalam (Tamil Dub)' },
  { value: 'Telugu', label: 'Telugu (Tamil Dub)' },
  { value: 'Kannada', label: 'Kannada (Tamil Dub)' },
] as const;

/**
 * Serialise JSON-LD for a <script> tag. "<" is escaped as < so that a value
 * containing "</script>" can never close the tag early.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export const ORG_LD = { '@type': 'Organization', name: ORG_NAME, url: SITE_URL };

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: absolute(it.path) })),
  };
}

export function itemListLd(name: string, items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, url: absolute(it.path), name: it.name })),
  };
}
