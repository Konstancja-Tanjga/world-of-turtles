import Link from 'next/link';
import { AUTORKA, NAZWA } from '@/lib/marka';
import { LINKI } from '@/lib/nawigacja';

/** The footer: where things are, and the colophon. */
export function Stopka() {
  return (
    <footer className="stopka">
      <div className="stopka__wnetrze">
        <div>
          <p className="stopka__nazwa">{NAZWA}</p>
          <p>Prywatny kurs o żółwiach lądowych, słodkowodnych i morskich.</p>
          <p className="stopka__autorzy">
            Pomysł i zdjęcia Teksas: <strong>{AUTORKA}</strong>. Treść i kod: razem z Claude (Anthropic).
          </p>
        </div>
        <nav aria-label="Stopka">
          <ul>
            {LINKI.map((l) => <li key={l.href}><Link href={l.href}>{l.etykieta}</Link></li>)}
            <li><Link href="/o-projekcie">O projekcie</Link></li>
          </ul>
        </nav>
        <div>
          <p>
            Tytuły: Półtawski Nowy, współczesna wersja Antykwy Półtawskiego, kroju zaprojektowanego dla polszczyzny. Tekst:
            Newsreader.
          </p>
          <p>Kurs nie zastępuje porady lekarza weterynarii.</p>
        </div>
      </div>
    </footer>
  );
}
