import { type ReactNode } from 'react';

interface SectionHeaderProps {
  /** Two-digit chapter number, e.g. "01". Chapters follow the journey order. */
  index: string;
  eyebrow: string;
  title: ReactNode;
  id?: string;
}

/**
 * The opening of every landing chapter: a mono index line, a hairline,
 * then the serif headline. Keeps the rhythm identical from section to section.
 */
export function SectionHeader({ index, eyebrow, title, id }: SectionHeaderProps) {
  return (
    <header className="col-span-12 grid grid-cols-subgrid gap-y-8">
      <p data-reveal className="col-span-12 flex items-center gap-4 eyebrow">
        <span className="text-solar">{index}</span>
        <span aria-hidden="true" className="h-px w-10 bg-hull" />
        <span>{eyebrow}</span>
      </p>
      <h2
        data-reveal
        id={id}
        className="col-span-12 max-w-headline text-display-lg text-bone md:col-span-10"
      >
        {title}
      </h2>
    </header>
  );
}
