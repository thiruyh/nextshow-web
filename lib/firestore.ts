import 'server-only';
import type { Firestore } from 'firebase-admin/firestore';

let db: Firestore | null | undefined;

export function firestoreConfigured(): boolean {
  return Boolean(process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY);
}

/** Returns a Firestore client, or null when the Firebase env vars are not set. */
export async function getDb(): Promise<Firestore | null> {
  if (db !== undefined) return db;
  if (!firestoreConfigured()) return (db = null);
  const { initializeApp, getApps, cert } = await import('firebase-admin/app');
  const { getFirestore } = await import('firebase-admin/firestore');
  const app =
    getApps()[0] ??
    initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY!.replace(/\\n/g, '\n'),
      }),
    });
  return (db = getFirestore(app));
}
