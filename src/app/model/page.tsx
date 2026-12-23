import type { Metadata } from 'next';
import { ModeleView } from '@/components/ModeleView';
import { NaglowekStrony } from '@/components/NaglowekStrony';
import { scenaBudowy } from '@/lib/content';

export const metadata: Metadata = { title: 'Model 3D', description: 'Pancerz, szkielet i narządy żółwia w obrotowym modelu.' };

export default function ModelPage() {
  return (
    <div className="page">
      <NaglowekStrony tytul="Model 3D" lead="Obróć, przetnij, zajrzyj pod pancerz. Wybierz część na modelu albo na liście." />
      <ModeleView sceny={['skorupa', 'szkielet', 'wnetrze', 'ksztalty', 'sprawdzian'].map(scenaBudowy)} />
    </div>
  );
}
