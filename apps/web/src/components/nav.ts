/** Primary navigation, shared by the desktop header, the mobile menu and the footer. */
export const NAV = [
  { href: '#journey', label: 'The journey' },
  { href: '#station', label: 'The station' },
  { href: '#explore', label: 'Explore' },
  { href: '#missions', label: 'Missions' },
  { href: '#faq', label: 'FAQ' },
] as const;

export const NAV_IDS = NAV.map((item) => item.href.slice(1));
