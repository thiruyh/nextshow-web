'use client';

import { useState } from 'react';
import { Icon } from './Icon';

export function Trailer({ id, title }: { id: string; title: string }) {
  const [on, setOn] = useState(false);
  if (!on)
    return (
      <div>
        <button className="btn" type="button" onClick={() => setOn(true)}>
          <Icon name="play" /> Watch Trailer
        </button>
      </div>
    );
  return (
    <div className="yt">
      <iframe src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1`} title={`${title} trailer`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
    </div>
  );
}
