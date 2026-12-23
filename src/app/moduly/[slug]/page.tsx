import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ButtonLink } from '@/components/ButtonLink';
import { Markdown } from '@/components/Markdown';
import { PostepModulu } from '@/components/PostepModulu';
import { moduly, przegladModulu, znajdzModul } from '@/lib/content';

export const dynamicParams = false;

export function generateStaticParams() {
  return moduly.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: PageProps<'/moduly/[slug]'>): Promise<Metadata> {
  const m = znajdzModul((await params).slug);
  return { title: m && `${m.id} ${m.tytul}`, description: m?.krotko };
}

export default async function ModulPage({ params }: PageProps<'/moduly/[slug]'>) {
  const { slug } = await params;
  const modul = znajdzModul(slug);
  if (!modul) notFound();
  const { zajawka, md } = await przegladModulu(slug);

  return (
    <div className="page modul">
      <header>
        <p className="modul__id">Moduł {modul.id}</p>
        <h1 className="modul__tytul">{modul.tytul}</h1>
        {zajawka && <p className="modul__zajawka">{zajawka}</p>}
      </header>
      <Markdown source={md} baseDir={`moduly/${slug}`} />
      <PostepModulu slug={slug} lekcje={modul.lekcje} />
      <div className="hero__akcje">
        <ButtonLink href={`/moduly/${slug}/${modul.lekcje[0].slug}`}>Zacznij od lekcji 1</ButtonLink>
      </div>
    </div>
  );
}
