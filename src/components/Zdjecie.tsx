import Image from 'next/image';
import type { Zdjecie as DaneZdjecia } from '@/lib/types';

/** Who took the picture and under what licence, with the links Creative Commons asks for. */
export function Autorstwo({ z }: { z: DaneZdjecia }) {
  return (
    <span className="zdjecie__autor">
      {z.strona ? (
        <a href={z.strona} target="_blank" rel="noreferrer">
          Fot. {z.autor}
        </a>
      ) : (
        <>Fot. {z.autor}</>
      )}
      {z.strona && (
        <>
          ,{' '}
          {z.licencjaUrl ? (
            <a href={z.licencjaUrl} target="_blank" rel="noreferrer">
              {z.licencja}
            </a>
          ) : (
            z.licencja === 'Public domain' ? 'domena publiczna' : z.licencja
          )}
        </>
      )}
    </span>
  );
}

/** A photo with its caption and credit. Tall pictures are kept narrow, so they do not take over the page. */
export function Zdjecie({ z, pierwsze = false, sizes = '(min-width: 48rem) 40rem, 100vw' }: { z: DaneZdjecia; pierwsze?: boolean; sizes?: string }) {
  return (
    <figure className="zdjecie" data-pion={z.wys > z.szer ? '' : undefined}>
      <Image src={`/zdjecia/${z.id}.webp`} alt={z.alt} width={z.szer} height={z.wys} sizes={sizes} preload={pierwsze} />
      <figcaption>
        <span>{z.podpis}.</span> <Autorstwo z={z} />
      </figcaption>
    </figure>
  );
}
