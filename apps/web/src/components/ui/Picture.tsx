interface PictureProps {
  /** Path without size and extension, e.g. `/images/station/view`. */
  src: string;
  /** Widths that exist on disk as `${src}-${width}.avif|webp`, smallest first. */
  widths: readonly number[];
  /** Intrinsic size of the largest file; reserves the box before it loads. */
  width: number;
  height: number;
  alt: string;
  sizes: string;
  className?: string;
  /** Below-the-fold images load lazily (the default). */
  priority?: boolean;
}

const srcSet = (src: string, widths: readonly number[], ext: string) =>
  widths.map((w) => `${src}-${w}.${ext} ${w}w`).join(', ');

/** AVIF with a WebP fallback, explicit dimensions, lazy by default. */
export function Picture({
  src,
  widths,
  width,
  height,
  alt,
  sizes,
  className,
  priority = false,
}: PictureProps) {
  const largest = widths[widths.length - 1] ?? width;
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(src, widths, 'avif')} sizes={sizes} />
      <img
        src={`${src}-${largest}.webp`}
        srcSet={srcSet(src, widths, 'webp')}
        sizes={sizes}
        width={width}
        height={height}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={className}
      />
    </picture>
  );
}
