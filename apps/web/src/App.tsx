import { SiteFooter } from './components/SiteFooter';
import { SiteHeader } from './components/SiteHeader';
import { useAfterFirstPaint } from './lib/useAfterFirstPaint';
import { useDeepLinkScroll } from './lib/useDeepLinkScroll';
import { useLenis } from './lib/useLenis';
import { Hero } from './sections/Hero';
import { Intro } from './sections/Intro';
import { Centrepiece } from './sections/Centrepiece';
import { Faq } from './sections/Faq';
import { Journey } from './sections/Journey';
import { Missions } from './sections/Missions';
import { Reserve } from './sections/Reserve';
import { Station } from './sections/Station';

export function App() {
  useLenis();
  const belowTheFold = useAfterFirstPaint();
  useDeepLinkScroll();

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
        {belowTheFold && (
          <>
            <Intro />
            <Journey />
            <Station />
            <Centrepiece />
            <Missions />
            <Faq />
            <Reserve />
          </>
        )}
      </main>
      {belowTheFold && <SiteFooter />}
    </>
  );
}
