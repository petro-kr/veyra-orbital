const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const year = new Intl.DateTimeFormat('en-GB', { year: 'numeric', timeZone: 'UTC' });
const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

/** Keeps “6 Jun” and “7 seats” on one line. */
const NBSP = '\u00A0';

const utc = (isoDate: string) => new Date(`${isoDate}T00:00:00Z`);

/** “6 Jun – 13 Jun 2031”, with non-breaking spaces inside each date. */
export function formatStay(departsOn: string, returnsOn: string): string {
  const nbsp = (text: string) => text.replace(/ /g, NBSP);
  return `${nbsp(day.format(utc(departsOn)))} – ${nbsp(day.format(utc(returnsOn)))}${NBSP}${year.format(utc(returnsOn))}`;
}

export const formatUsd = (amount: number): string => usd.format(amount);

export function seatsLeftLabel(seatsLeft: number): string {
  if (seatsLeft <= 0) return 'Fully booked';
  if (seatsLeft === 1) return 'Last seat';
  return `${seatsLeft}${NBSP}seats left`;
}
