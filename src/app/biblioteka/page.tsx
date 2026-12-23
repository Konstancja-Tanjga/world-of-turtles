import type { Metadata } from 'next';
import { FilmView } from '@/components/FilmView';
import { NaglowekStrony } from '@/components/NaglowekStrony';
import { Autorstwo, Zdjecie } from '@/components/Zdjecie';
import { filmy, ksiazki, zdjecia, zdjecie, zrodla } from '@/lib/content';

export const metadata: Metadata = { title: 'Biblioteka', description: 'Książki, filmy, dawne ryciny i źródła kursu.' };

const JEZYKI: Record<string, string> = { pl: 'po polsku', en: 'po angielsku', la: 'po łacinie' };

export default function BibliotekaPage() {
  return (
    <div className="page">
      <NaglowekStrony tytul="Biblioteka" lead="Co czytać, co oglądać i skąd są fakty w lekcjach." />

      <section aria-labelledby="ksiazki">
        <h2 id="ksiazki" className="sekcja__tytul">Książki</h2>
        <ul className="ksiazki">
          {ksiazki.map((k) => (
            <li key={k.tytul}>
              <span className="ksiazki__tytul">{k.url ? <a href={k.url} target="_blank" rel="noreferrer">{k.tytul}</a> : k.tytul}</span>
              <span>{[k.autor, k.wydanie, JEZYKI[k.jezyk]].filter(Boolean).join(', ')}</span>
              <span className="ksiazki__opis">{k.opis}</span>
            </li>
          ))}
        </ul>
        <blockquote className="cytat" lang="en">
          <p>These huge reptiles, surrounded by the black lava, the leafless shrubs, and large cacti, seemed to my fancy like some antediluvian animals.</p>
          <footer>Charles Darwin, <cite>The Voyage of the Beagle</cite>, rozdz. XVII</footer>
        </blockquote>
      </section>

      <section aria-labelledby="filmy">
        <h2 id="filmy" className="sekcja__tytul">Filmy</h2>
        <div className="filmy">{filmy.map((f) => <FilmView key={f.id} film={f} />)}</div>
      </section>

      <section aria-labelledby="ryciny">
        <h2 id="ryciny" className="sekcja__tytul">Dawne ryciny i szkielety</h2>
        <div className="galeria">
          {['haeckel', 'bojanus', 'archelon', 'szkielet-sloniowy', 'szkielet-morski', 'czaszka-skorzastego'].map((id) => (
            <Zdjecie key={id} z={zdjecie(id)} sizes="(min-width: 60rem) 24rem, 100vw" />
          ))}
        </div>
      </section>

      <section aria-labelledby="zrodla">
        <h2 id="zrodla" className="sekcja__tytul">Źródła lekcji</h2>
        <ul className="lista-zrodel">
          {zrodla.map((z) => <li key={z.id}><a href={z.url} target="_blank" rel="noreferrer">{z.tytul}</a></li>)}
        </ul>
        <details className="autorzy">
          <summary>Autorzy wszystkich zdjęć ({zdjecia.length})</summary>
          <ul className="lista-zrodel">
            {zdjecia.map((z) => <li key={z.id}>{z.podpis}. <Autorstwo z={z} /></li>)}
          </ul>
        </details>
      </section>
    </div>
  );
}
