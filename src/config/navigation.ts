/**
 * Single source of truth for header and footer navigation.
 * The owner edits this file only — never HTML in components.
 */
export interface NavLink {
  label: string;
  href: string;
  external?: boolean;
}
export interface NavGroup {
  label: string;
  href?: string;
  /** Pages that belong to this group without being in its menu, so it still highlights. */
  match?: string[];
  children?: NavLink[];
}

/**
 * Four top-level concepts: what you can book, what you can learn, what's
 * happening overhead, and who Mo is.
 *
 * Current Sky remains top-level because it is both a recurring-content engine
 * and a search entry point. Its dropdown exposes the three distinct ways a
 * visitor can enter the ecosystem: Mo's live editorial timeline, rising-sign
 * guidance, or a date-first calendar view. Annual overviews and the archive
 * remain available contextually from the Current Sky pages and through search
 * rather than competing for primary-navigation attention.
 *
 * Dormant or duplicate hubs stay out of primary navigation until they have a
 * distinct job. Courses has nothing to sell yet, Guides currently duplicates
 * Resources/Birth Time, and Videos has no published entries. Their URLs remain
 * available for future use without asking visitors to choose empty sections.
 */
export const primaryNav: NavGroup[] = [
  {
    label: "Readings",
    href: "/readings/",
    match: ["/book/", "/prepare-for-your-reading/"],
    children: [
      { label: "All Readings & Prices", href: "/readings/" },
      { label: "Find Your Reading", href: "/reading-finder/" },
      { label: "How Readings Work", href: "/how-readings-work/" },
      { label: "FAQs", href: "/frequently-asked-questions/" },
      { label: "Gift a Reading", href: "/readings/gift/" },
    ],
  },
  {
    label: "Learn Astrology",
    href: "/explore/",
    match: [
      "/tools/",
      "/birth-time/",
      "/birth-time-toolkit/",
      "/resources/",
    ],
    children: [
      { label: "Start Here", href: "/start-here/" },
      { label: "All Topics", href: "/explore/" },
      { label: "Blog", href: "/blog/" },
    ],
  },
  {
    label: "Current Sky",
    href: "/current-sky/",
    children: [
      { label: "What's Happening Now", href: "/current-sky/" },
      { label: "Calendar", href: "/current-sky/calendar/" },
      { label: "Horoscopes by Rising Sign", href: "/horoscopes/" },
    ],
  },
  {
    label: "About Mo",
    href: "/about/",
    match: ["/approach/"],
    children: [
      { label: "Meet Mo", href: "/about/" },
      { label: "Training & Credentials", href: "/credentials/" },
      { label: "Newsletter", href: "/newsletter/" },
      { label: "Contact", href: "/contact/" },
    ],
  },
];

export const ctaNav: NavLink = { label: "Book a Reading", href: "/book/" };

/**
 * The footer is the deeper version of the same four visitor concepts used in
 * the header. It may expose secondary destinations, but it should not invent a
 * second taxonomy for the site.
 */
export const footerNav: Record<string, NavLink[]> = {
  Readings: [
    { label: "All Readings & Prices", href: "/readings/" },
    { label: "Find Your Reading", href: "/reading-finder/" },
    { label: "How Readings Work", href: "/how-readings-work/" },
    { label: "FAQs", href: "/frequently-asked-questions/" },
    { label: "Gift a Reading", href: "/readings/gift/" },
    { label: "Book a Reading", href: "/book/" },
  ],
  "Learn Astrology": [
    { label: "Start Here", href: "/start-here/" },
    { label: "All Topics", href: "/explore/" },
    { label: "Blog", href: "/blog/" },
    { label: "Interactive Chart Guide", href: "/tools/explore-your-chart/" },
    { label: "Find Your Birth Time", href: "/birth-time/" },
    { label: "Glossary", href: "/explore/glossary/" },
    { label: "Resources", href: "/resources/" },
  ],
  "Current Sky": [
    { label: "What's Happening Now", href: "/current-sky/" },
    { label: "Calendar", href: "/current-sky/calendar/" },
    { label: "Horoscopes by Rising Sign", href: "/horoscopes/" },
    { label: "The Sky in 2027", href: "/current-sky/the-sky-in-2027/" },
    { label: "Archive", href: "/current-sky/archive/" },
  ],
  "About Mo": [
    { label: "Meet Mo", href: "/about/" },
    { label: "Training & Credentials", href: "/credentials/" },
    { label: "Newsletter", href: "/newsletter/" },
    { label: "Contact", href: "/contact/" },
  ],
};

/**
 * Policy links render as an inline row in the footer's bottom bar, not as a
 * fifth column. Twelve stacked links in one column made the footer enormous
 * and buried the pages people actually want.
 */
export const policyNav: NavLink[] = [
  { label: "Privacy", href: "/privacy/" },
  { label: "Terms", href: "/terms/" },
  { label: "Disclaimer", href: "/disclaimer/" },
  { label: "Cancel or Reschedule", href: "/booking-policy/" },
  { label: "Accessibility", href: "/accessibility/" },
];
