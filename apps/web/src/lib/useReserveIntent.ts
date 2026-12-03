import { MISSION_TIERS, type MissionTier } from '@veyra/shared';
import { useCallback, useEffect, useState } from 'react';

const isTier = (value: string | undefined): value is MissionTier =>
  MISSION_TIERS.some((tier) => tier === value);

/**
 * Every “Reserve a seat” link on the page points at `#reserve`. Clicking one
 * still scrolls there, and also opens the reservation form; a mission card
 * adds `data-reserve-tier` so its tier is already chosen.
 */
export function useReserveIntent() {
  const [open, setOpen] = useState(false);
  const [tier, setTier] = useState<MissionTier | undefined>(undefined);

  const openFlow = useCallback((next?: MissionTier) => {
    setOpen(true);
    if (next) setTier(next);
  }, []);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a[href="#reserve"]');
      if (!link) return;
      const requested = link.dataset.reserveTier;
      openFlow(isTier(requested) ? requested : undefined);
    };
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('click', onClick);
    };
  }, [openFlow]);

  return { open, tier, openFlow };
}
