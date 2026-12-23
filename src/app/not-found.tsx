import { ButtonLink } from '@/components/ButtonLink';
import { NaglowekStrony } from '@/components/NaglowekStrony';

export default function NotFound() {
  return (
    <div className="page page--reading">
      <NaglowekStrony tytul="Tej strony tu nie ma" lead="Może odeszła powoli i jeszcze ją widać w menu." akcje={<ButtonLink href="/">Strona główna</ButtonLink>} />
    </div>
  );
}
