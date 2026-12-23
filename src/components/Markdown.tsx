import Link from 'next/link';
import type { ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import { resolveContentHref } from '@/lib/links';
import { idNaglowkow } from '@/lib/naglowki';
import { film, scenaBudowy, zdjecie, zrodlo } from '@/lib/content';
import { ArticleMargin } from './ds';
import { FilmView } from './FilmView';
import { Model3D } from './Model3D';
import { Schemat } from './Schemat';
import { SterownikView } from './SterownikView';
import { Zdjecie } from './Zdjecie';

type Attrs = Record<string, unknown> & { children?: ReactNode };
type HastNode = { type: string; tagName?: string; value?: string; properties?: Record<string, unknown>; children?: HastNode[] };

const attr = (props: Attrs, name: string) => {
  const node = props.node as { properties?: Attrs } | undefined;
  const camel = name.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
  const v = props[name] ?? node?.properties?.[name] ?? node?.properties?.[camel];
  return typeof v === 'string' || typeof v === 'number' ? String(v) : '';
};

const tekstWezla = (n: HastNode): string => (n.type === 'text' ? (n.value ?? '') : (n.children ?? []).map(tekstWezla).join(''));

/** Gives every h2 the id the table of contents links to (same rule as the server's `toc`). */
function rehypeIdNaglowkow() {
  return (drzewo: HastNode) => {
    const h2: HastNode[] = [];
    const zbierz = (n: HastNode) => {
      if (n.type === 'element' && n.tagName === 'h2') h2.push(n);
      n.children?.forEach(zbierz);
    };
    zbierz(drzewo);
    const ids = idNaglowkow(h2.map((n) => tekstWezla(n).trim()));
    h2.forEach((n, i) => (n.properties = { ...n.properties, id: ids[i] }));
  };
}

/**
 * Lesson tags, each with the opening tag on its own line and blank lines
 * inside so the content stays Markdown:
 *
 *   <margines>          a side note beside the next paragraph (above it on a phone)
 *   <zadanie data-czas="20 min">   an exercise box: what to do, with a time
 *   <zdjecie data-id="…">          a photo from content/zdjecia.json, with its credit
 *   <film data-id="…">             a YouTube film from content/biblioteka.json
 *   <model-3d data-scena="…">      a scene of the 3D model
 *   <schemat data-id="…">          a labelled drawing from Schemat.tsx
 *   <sterownik>                   the climate rules to try out
 *   <zrodla data-id="… …">         the lesson's sources (ids separated by spaces)
 */
const lessonTags = {
  zdjecie: (props: Attrs) => <Zdjecie z={zdjecie(attr(props, 'data-id'))} />,
  film: (props: Attrs) => <FilmView film={film(attr(props, 'data-id'))} />,
  'model-3d': (props: Attrs) => (
    <div className="lekcja-model">
      <Model3D scena={scenaBudowy(attr(props, 'data-scena'))} />
    </div>
  ),
  schemat: (props: Attrs) => <Schemat id={attr(props, 'data-id')} />,
  sterownik: () => <SterownikView />,
  zrodla: (props: Attrs) => (
    <aside className="zrodla" aria-label="Źródła">
      <p className="zrodla__tytul">Źródła</p>
      <ul>
        {attr(props, 'data-id')
          .split(/\s+/)
          .filter(Boolean)
          .map(zrodlo)
          .map((z) => (
            <li key={z.id}>
              <a href={z.url} target="_blank" rel="noreferrer">
                {z.tytul}
              </a>
            </li>
          ))}
      </ul>
    </aside>
  ),
  margines: ({ children }: { children?: ReactNode }) => (
    <ArticleMargin>
      <div className="margines">{children}</div>
    </ArticleMargin>
  ),
  zadanie: (props: Attrs) => (
    <aside className="zadanie" aria-label="Ćwiczenie">
      <p className="zadanie__etykieta">
        Ćwiczenie{attr(props, 'data-czas') && <span className="zadanie__czas">, {attr(props, 'data-czas')}</span>}
      </p>
      <div className="zadanie__tresc">{props.children}</div>
    </aside>
  ),
};

const link = (baseDir: string): Components['a'] =>
  function MarkdownLink({ href = '', children }) {
    const target = resolveContentHref(href, baseDir);
    if (/^https?:/.test(target)) {
      return (
        <a href={target} target="_blank" rel="noreferrer">
          {children}
        </a>
      );
    }
    return <Link href={target}>{children}</Link>;
  };

/**
 * Renders lesson Markdown from `content/`. Raw HTML is allowed for the lesson
 * tags: the content is authored in this repository, never taken from users.
 */
export function Markdown({ source, baseDir, quiz }: { source: string; baseDir: string; quiz?: ReactNode }) {
  return (
    <div className="prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, rehypeIdNaglowkow]}
        components={{
          a: link(baseDir),
          table: ({ children }) => (
            <div className="prose__table" role="region" aria-label="Tabela" tabIndex={0}>
              <table>{children}</table>
            </div>
          ),
          ...(lessonTags as unknown as Components),
          ...({ 'quiz-krokowy': () => quiz ?? null } as unknown as Components),
        }}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}

/** One paragraph of Markdown rendered without its <p>, for a slot that is already one. */
export function MarkdownInline({ source, baseDir }: { source: string; baseDir: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} disallowedElements={['p']} unwrapDisallowed components={{ a: link(baseDir) }}>
      {source}
    </ReactMarkdown>
  );
}
