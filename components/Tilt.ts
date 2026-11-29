'use client';

import { useCallback, useRef } from 'react';

/**
 * Light 3D tilt for cards and posters. It only runs with a fine pointer (mouse or trackpad)
 * and when the visitor has not asked for reduced motion, so touch and accessibility users
 * get a flat, still card.
 */
export function useTilt<T extends HTMLElement>(max = 6) {
  const ok = useRef<boolean | null>(null);
  const can = () => {
    if (ok.current === null) {
      ok.current =
        typeof window !== 'undefined' &&
        window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return ok.current;
  };
  const onPointerMove = useCallback(
    (e: React.PointerEvent<T>) => {
      if (!can()) return;
      const el = e.currentTarget;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--ry', `${((x - 0.5) * 2 * max).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${((0.5 - y) * 2 * max).toFixed(2)}deg`);
      el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
      el.classList.add('on');
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [max],
  );
  const onPointerLeave = useCallback((e: React.PointerEvent<T>) => {
    const el = e.currentTarget;
    el.classList.remove('on');
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  }, []);
  return { onPointerMove, onPointerLeave };
}
