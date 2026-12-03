import { ButtonLink } from './ui/ButtonLink';
import { Wordmark } from './ui/Wordmark';

const NAV = [
  { href: '#journey', label: 'The journey' },
  { href: '#station', label: 'The station' },
  { href: '#missions', label: 'Missions' },
  { href: '#faq', label: 'FAQ' },
] as const;

/** Overlaid on the hero; transparent so the sky reads edge to edge. */
export function SiteHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-20 animate-fade-in">
      <div className="page-container flex h-header items-center justify-between gap-6">
        <a
          href="#top"
          aria-label="Veyra Orbital, back to top"
          className="-mx-2 rounded-sm px-2 py-3"
        >
          <Wordmark />
        </a>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="inline-flex min-h-11 items-center rounded-pill px-4 text-ui text-mist transition-colors duration-(--duration-ui) hover:text-bone"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <ButtonLink href="#reserve" variant="ghost" size="sm">
          Reserve a seat
        </ButtonLink>
      </div>
    </header>
  );
}
