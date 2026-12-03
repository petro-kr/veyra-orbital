import { useEffect, useState } from 'react';

/**
 * Returns the id of the section that currently crosses the middle of the
 * viewport, or null when none of `ids` does (e.g. in the hero).
 */
export function useActiveSection(ids: readonly string[]): string | null {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join('|');

  useEffect(() => {
    const visible = new Set<string>();
    const order = key.split('|');
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        setActive(order.find((id) => visible.has(id)) ?? null);
      },
      // A one-pixel band across the middle of the screen.
      { rootMargin: '-50% 0px -50% 0px' },
    );
    for (const id of order) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => {
      observer.disconnect();
    };
  }, [key]);

  return active;
}
