import { NextResponse } from 'next/server';
import { isAuthorized } from '@/lib/adminAuth';
import { getDb } from '@/lib/firestore';
import { draftToMovie, validateDraft, type DraftInput } from '@/lib/draft';

export const dynamic = 'force-dynamic';

/** Queues a draft movie in Firestore with verified=false. It goes live only after verification. */
export async function POST(req: Request) {
  if (!isAuthorized(req.headers.get('authorization'))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  let body: DraftInput;
  try {
    body = (await req.json()) as DraftInput;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  const problems = validateDraft(body);
  if (problems.length) return NextResponse.json({ error: problems.join(' ') }, { status: 422 });
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'Firestore is not configured, so drafts cannot be saved yet.' }, { status: 501 });
  const ref = db.collection('movies').doc();
  const movie = draftToMovie(body, `NS-D${ref.id.slice(0, 8).toUpperCase()}`);
  const clash = await db.collection('movies').where('slug', '==', movie.slug).limit(1).get();
  if (!clash.empty) return NextResponse.json({ error: `A film with the slug ${movie.slug} already exists.` }, { status: 409 });
  await ref.set({ ...movie, createdAt: new Date().toISOString() });
  return NextResponse.json({ ok: true, id: movie.id, slug: movie.slug }, { status: 201 });
}
