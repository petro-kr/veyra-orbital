import { FIRST_FLIGHT_YEAR, STAY_NIGHTS } from '@veyra/shared';

/**
 * Temporary shell: proves the design tokens end to end.
 * Replaced by the real landing sections in the next stage.
 */
export function App() {
  return (
    <main className="flex min-h-dvh flex-col justify-between py-section-sm">
      <header className="page-container flex items-center justify-between">
        <span className="eyebrow text-bone">Veyra Orbital</span>
        <span className="eyebrow">First flights {FIRST_FLIGHT_YEAR}</span>
      </header>

      <section className="page-grid gap-y-10">
        <p className="col-span-12 eyebrow">Low Earth orbit · 400&nbsp;km</p>
        <h1 className="col-span-12 text-display-xl lg:col-span-10">
          Seven nights <em className="text-solar-soft">above</em> everything.
        </h1>
        <p className="col-span-12 max-w-prose text-lead text-mist md:col-span-7 lg:col-span-5">
          A private station, {STAY_NIGHTS}&nbsp;nights, sixteen sunrises a day. Reservations for the
          first season are opening now.
        </p>
      </section>

      <footer className="page-container flex flex-wrap items-center justify-between gap-4 border-t hairline pt-6">
        <span className="text-small text-haze">© {new Date().getFullYear()} Veyra Orbital</span>
        <span className="eyebrow">Foundation build</span>
      </footer>
    </main>
  );
}
