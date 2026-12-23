/** The course's mark: one vertebral scute with its neighbours' seams, as on the shell map. */
export function Znak({ klasa = 'znak' }: { klasa?: string }) {
  return (
    <svg className={klasa} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M16 2.5C23.5 2.5 28.5 9 28.5 17S23.5 29.5 16 29.5 3.5 25 3.5 17 8.500 2.500 16 2.5Z" fill="var(--in-szew)" stroke="var(--in-rog)" />
      <path d="M11 11h10l4 5.500-4 5.500H11l-4-5.500Z" fill="var(--in-rog)" />
      <path d="M13.500 13.500h5l2 3-2 3h-5l-2-3Z" fill="#6d3d16" />
      <path d="M14.800 15.200h2.600l.8 1.300-.8 1.300h-2.600l-.8-1.300Z" fill="var(--in-rog-jasny)" />
      <path d="M12 9V4.600M20 9V4.600M12 24v4M20 24v4M5 16.500H4M27 16.500h1" stroke="var(--in-rog)" strokeWidth="1.600" strokeLinecap="round" />
    </svg>
  );
}
