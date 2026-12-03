import { useOrbitClock } from '@/lib/useOrbitClock';
import { NAV } from './nav';
import { Wordmark } from './ui/Wordmark';

/** Wordmark, coordinates and small print. Deliberately still. */
export function SiteFooter() {
  const { utc } = useOrbitClock();

  return (
    <footer className="border-t hairline">
      <div className="page-grid gap-y-12 py-section-sm">
        <div className="col-span-12 flex flex-col gap-6 md:col-span-5">
          <Wordmark />
          <p className="max-w-caption text-body text-mist">
            Week-long stays on a private station in low Earth orbit. First flights 2031.
          </p>
        </div>

        <nav aria-label="Footer" className="col-span-6 md:col-span-3 md:col-start-7">
          <ul className="flex flex-col gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="inline-flex min-h-11 items-center text-ui text-mist transition-colors duration-(--duration-ui) hover:text-bone"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <dl className="col-span-6 flex flex-col gap-5 md:col-span-3">
          <div className="flex flex-col gap-1.5">
            <dt className="eyebrow text-haze">Orbit</dt>
            <dd className="font-mono text-small text-bone tabular-nums">400&nbsp;km · 51.6°</dd>
          </div>
          <div className="flex flex-col gap-1.5">
            <dt className="eyebrow text-haze">Station time</dt>
            <dd className="font-mono text-small text-bone tabular-nums">
              <time>{utc}</time> UTC
            </dd>
          </div>
          <div className="flex flex-col gap-1.5">
            <dt className="eyebrow text-haze">Training centre</dt>
            <dd className="font-mono text-small text-bone">Lisbon, Portugal</dd>
          </div>
        </dl>

        <div className="col-span-12 flex flex-col gap-4 border-t hairline pt-8 text-small text-haze sm:flex-row sm:items-center sm:justify-between">
          <p>Veyra Orbital is a fictional company, built as a design study.</p>
          <a
            href="#top"
            className="inline-flex min-h-11 items-center gap-2 text-mist transition-colors duration-(--duration-ui) hover:text-bone"
          >
            Back to the top
            <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
