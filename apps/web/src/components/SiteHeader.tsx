import { useActiveSection } from '@/lib/useActiveSection';
import { useHeaderState } from '@/lib/useHeaderState';
import { MobileMenu } from './MobileMenu';
import { NAV, NAV_IDS } from './nav';
import { ButtonLink } from './ui/ButtonLink';
import { Wordmark } from './ui/Wordmark';

/**
 * Transparent over the hero; once the page scrolls it gains a dark glass
 * backdrop, slides away while reading down and returns on the first scroll up.
 */
export function SiteHeader() {
  const { scrolled, hidden } = useHeaderState();
  const active = useActiveSection(NAV_IDS);

  return (
    <header
      data-scrolled={scrolled}
      data-hidden={hidden}
      className="group/header fixed inset-x-0 top-0 z-30 animate-fade-in transition-[transform,background-color,border-color] duration-(--duration-reveal) ease-out-expo data-[hidden=true]:not-focus-within:-translate-y-full"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 border-b border-transparent opacity-0 backdrop-blur-xl transition-opacity duration-(--duration-reveal) ease-out-expo group-data-[scrolled=true]/header:border-hull/50 group-data-[scrolled=true]/header:bg-void/75 group-data-[scrolled=true]/header:opacity-100"
      />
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
            {NAV.map((item) => {
              const current = active === item.href.slice(1);
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-current={current ? 'location' : undefined}
                    className="group/link relative inline-flex min-h-11 items-center rounded-pill px-4 text-ui text-mist transition-colors duration-(--duration-ui) hover:text-bone aria-[current=location]:text-bone"
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-4 bottom-2 h-px origin-left scale-x-0 bg-solar transition-transform duration-(--duration-reveal) ease-out-expo group-aria-[current=location]/link:scale-x-100"
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <ButtonLink href="#reserve" variant="ghost" size="sm" className="max-sm:hidden">
            Reserve a seat
          </ButtonLink>
          <MobileMenu active={active} />
        </div>
      </div>
    </header>
  );
}
