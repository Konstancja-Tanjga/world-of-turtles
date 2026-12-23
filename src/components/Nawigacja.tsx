'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useState } from 'react';
import { useKontynuuj } from '@/lib/kontynuuj';
import { biezacy, LINKI } from '@/lib/nawigacja';
import type { ModulNawigacji } from './AppFrame';
import { Znak } from './Znak';
import { NAZWA } from '@/lib/marka';

/** The global navigation: the course's mark, its sections and "Kontynuuj". On a phone the sections fold into a menu. */
export function Nawigacja({ moduly }: { moduly: ModulNawigacji[] }) {
  const pathname = usePathname();
  const [menuNa, setMenuNa] = useState<string | null>(null);
  const menu = menuNa === pathname;
  const idMenu = useId();
  const kontynuacja = useKontynuuj(moduly);
  const dokad = kontynuacja.stan === 'lekcja' && kontynuacja.href !== pathname ? kontynuacja : null;

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuNa(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menu]);

  return (
    <header className="nav">
      <div className="nav__wnetrze">
        <Link href="/" className="nav__marka" aria-current={pathname === '/' ? 'page' : undefined}>
          <Znak />
          <span className="nav__nazwa">{NAZWA}</span>
        </Link>
        <nav aria-label="Główna" className="nav__linki" id={idMenu} data-otwarte={menu ? '' : undefined}>
          <ul>
            {LINKI.map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={biezacy(l, pathname)} className="nav__link">
                  {l.etykieta}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {dokad && (
          <Link href={dokad.href} className="bh-button bh-button--primary bh-button--sm bh-focusable nav__dalej" title={dokad.opis}>
            {dokad.etykieta}
          </Link>
        )}
        <button
          type="button"
          className="nav__menu bh-focusable"
          aria-expanded={menu}
          aria-controls={idMenu}
          onClick={() => setMenuNa(menu ? null : pathname)}
        >
          {menu ? 'Zamknij' : 'Menu'}
        </button>
      </div>
    </header>
  );
}
