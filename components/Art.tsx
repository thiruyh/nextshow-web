import { artBackground, monogram } from '@/lib/format';

/** Title art. Licensed posters are not available yet, so each film gets a generated duotone. */
export function Art({ title, className = '', showTitle = true, children }: { title: string; className?: string; showTitle?: boolean; children?: React.ReactNode }) {
  return (
    <div className={`art ${className}`} style={{ background: artBackground(title) }} role="img" aria-label={`${title} title art`}>
      <span className="mono" aria-hidden="true">{monogram(title)}</span>
      {children}
      {showTitle && <span className="ttl" aria-hidden="true">{title}</span>}
    </div>
  );
}
