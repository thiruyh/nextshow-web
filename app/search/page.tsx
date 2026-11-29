import type { Metadata } from 'next';
import { getLists } from '@/lib/data';
import { toCard } from '@/lib/view';
import { PageHead } from '@/components/Blocks';
import { SearchResults } from '@/components/SearchResults';

export const metadata: Metadata = {
  title: 'Search Tamil Movies, Stars and OTT Releases',
  description: 'Search Tamil movies, actors, directors, music composers, OTT platforms and cinema news on NextShow.ai.',
  alternates: { canonical: '/search' },
  robots: { index: false, follow: true },
};

type Props = { searchParams: Promise<{ q?: string }> };

export default async function Search({ searchParams }: Props) {
  const q = ((await searchParams).q ?? '').slice(0, 100);
  const { movies, today } = await getLists();
  return (
    <div className="wrap">
      <PageHead title="Search Next Show" sub="Find any Tamil film, actor, director, composer, platform or genre." />
      <SearchResults initial={q} cards={movies.map((m) => toCard(m, today))} />
    </div>
  );
}
