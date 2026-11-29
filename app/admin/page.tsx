import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { adminEnabled } from '@/lib/adminAuth';
import { firestoreConfigured } from '@/lib/firestore';
import { PLATFORMS } from '@/lib/format';
import { PageHead } from '@/components/Blocks';
import { QuickAdd } from '@/components/QuickAdd';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };

export default function Admin() {
  if (!adminEnabled()) notFound();
  return (
    <div className="wrap">
      <PageHead title="Admin" sub="Quick-add a film. New entries are saved as drafts and appear on the site only after the verification agent confirms them." />
      <QuickAdd platforms={[...PLATFORMS]} canSave={firestoreConfigured()} />
    </div>
  );
}
