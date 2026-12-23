'use client';

import { useState } from 'react';
import type { Film } from '@/lib/types';
import { Button } from './ds';

const JEZYKI: Record<string, string> = { pl: 'po polsku', en: 'po angielsku' };

/** A YouTube film that loads nothing from YouTube until it is played, with a plain link beside it. */
export function FilmView({ film }: { film: Film }) {
  const [gra, setGra] = useState(false);
  return (
    <figure className="film">
      {gra ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${film.yt}?autoplay=1`}
          title={film.tytul}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : null}
      <figcaption>
        <span className="film__tytul">{film.tytul}</span>
        <span className="film__opis">
          {[film.kanal, JEZYKI[film.jezyk]].filter(Boolean).join(', ')}. {film.opis}
        </span>
        <span className="film__akcje">
          {!gra && (
            <Button size="sm" onClick={() => setGra(true)}>
              Odtwórz tutaj
            </Button>
          )}
          <a href={`https://www.youtube.com/watch?v=${film.yt}`} target="_blank" rel="noreferrer">
            Otwórz na YouTube
          </a>
        </span>
      </figcaption>
    </figure>
  );
}
