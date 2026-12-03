import { type ReactNode } from 'react';

interface StationFeatureProps {
  id: string;
  label: string;
  title: ReactNode;
  media: ReactNode;
  children: ReactNode;
  /** Put the media on the right (5/7 instead of 7/5). */
  flip?: boolean;
}

/** The split pattern from the art direction: tall media on 7 columns, copy on 5. */
export function StationFeature({
  id,
  label,
  title,
  media,
  children,
  flip = false,
}: StationFeatureProps) {
  return (
    <article
      aria-labelledby={id}
      className="col-span-12 grid grid-cols-subgrid items-center gap-y-10"
    >
      <div
        data-mask
        className={[
          'relative col-span-12 -mx-margin overflow-hidden bg-abyss sm:mx-0 sm:rounded-lg md:col-span-7',
          flip ? 'md:order-2 md:col-start-6' : '',
        ].join(' ')}
      >
        <div data-mask-media className="size-full">
          {media}
        </div>
      </div>
      <div
        className={[
          'col-span-12 flex flex-col gap-6 md:col-span-5 lg:col-span-4',
          flip ? 'md:order-1 md:col-start-1' : 'md:col-start-8 lg:col-start-9',
        ].join(' ')}
      >
        <p data-reveal className="eyebrow">
          {label}
        </p>
        <h3 data-reveal id={id} className="text-display-md text-bone">
          {title}
        </h3>
        {children}
      </div>
    </article>
  );
}
