import type { Metadata } from 'next';
import Link from 'next/link';
import { NaglowekStrony } from '@/components/NaglowekStrony';
import { PostepModulu } from '@/components/PostepModulu';
import { moduly, sciezki } from '@/lib/content';

export const metadata: Metadata = { title: 'Plan kursu', description: 'Trzy ścieżki, czternaście modułów, trzydzieści jeden krótkich lekcji.' };

export default function PlanPage() {
  return (
    <div className="page">
      <NaglowekStrony tytul="Plan kursu" lead="Lekcja zajmuje kilka minut i prawie zawsze kończy się quizem. Kolejność jest dowolna, ale A3 warto zrobić przed C3." />
      {sciezki.map((s) => (
        <section key={s.id} aria-labelledby={`sciezka-${s.id}`}>
          <h2 id={`sciezka-${s.id}`} className="sekcja__tytul">{s.nazwa}</h2>
          <p className="sekcja__opis">{s.opis}</p>
          <div className="plan__moduly">
            {moduly
              .filter((m) => m.sciezka === s.id)
              .map((m) => (
                <article key={m.id} className="plan__modul">
                  <h3>
                    <Link href={`/moduly/${m.slug}`}>
                      <span className="spis__id">{m.id}</span> {m.tytul}
                    </Link>
                  </h3>
                  <p>{m.krotko}</p>
                  <PostepModulu slug={m.slug} lekcje={m.lekcje} />
                </article>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
