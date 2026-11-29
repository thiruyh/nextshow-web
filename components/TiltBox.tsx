'use client';

import { useTilt } from './Tilt';

/** A wrapper that tilts its child in 3D under the mouse (movie page poster). */
export function TiltBox({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const t = useTilt<HTMLDivElement>(8);
  return (
    <div className={`tilt ${className}`} {...t} style={{ position: 'relative' }}>
      <span className="shine" aria-hidden="true" />
      {children}
    </div>
  );
}
