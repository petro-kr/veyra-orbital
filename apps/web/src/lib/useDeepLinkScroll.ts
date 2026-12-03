import { useEffect } from 'react';
import { ScrollTrigger } from './gsap';
import { scrollToHash } from './useLenis';

/**
 * Opens `/#faq` at the FAQ. The browser tries to scroll to the anchor before React has
 * rendered it, so do it again once the page is built, the fonts have settled the layout
 * and ScrollTrigger has added the pinned sections' spacing.
 */
export function useDeepLinkScroll(): void {
  useEffect(() => {
    const { hash } = window.location;
    if (hash.length < 2) return;
    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (cancelled) return;
      ScrollTrigger.refresh();
      scrollToHash(hash, { immediate: true });
    });
    return () => {
      cancelled = true;
    };
  }, []);
}
