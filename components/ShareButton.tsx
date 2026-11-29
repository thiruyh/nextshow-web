'use client';

import { Icon } from './Icon';
import { useSite } from './Providers';

export function ShareButton({ url, title }: { url: string; title: string }) {
  const { toast } = useSite();
  return (
    <button
      className="btn"
      type="button"
      onClick={async () => {
        try {
          if (navigator.share) await navigator.share({ title, url });
          else {
            await navigator.clipboard.writeText(url);
            toast('Link copied');
          }
        } catch {
          /* cancelled */
        }
      }}
    >
      <Icon name="share" /> Share
    </button>
  );
}
