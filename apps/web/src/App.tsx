import { SiteHeader } from './components/SiteHeader';
import { useLenis } from './lib/useLenis';
import { Hero } from './sections/Hero';
import { Intro } from './sections/Intro';
import { Centrepiece } from './sections/Centrepiece';
import { Journey } from './sections/Journey';
import { Station } from './sections/Station';

export function App() {
  useLenis();

  return (
    <>
      <a
        href="#main"
        className="fixed top-3 left-3 z-50 -translate-y-24 rounded-pill bg-bone px-5 py-3 text-ui text-void focus-visible:translate-y-0"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">
        <Hero />
        <Intro />
        <Journey />
        <Station />
        <Centrepiece />
      </main>
    </>
  );
}
