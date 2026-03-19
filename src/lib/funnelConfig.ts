// Stripe price IDs for all funnel products
// These map to the Stripe products created for each funnel

export interface FunnelStripeConfig {
  book: { priceId: string; cents: number };
  otm: { priceId: string; cents: number; originalCents: number };
  downsell?: { priceId: string; cents: number };
  bump: { priceId: string; cents: number };
}

export const FUNNEL_STRIPE_IDS: Record<string, FunnelStripeConfig> = {
  "sacred-not-sinful": {
    book: { priceId: "price_1TAgkaKM3bFtsNWNpJfoR9Zd", cents: 2700 },
    otm: { priceId: "price_1TAgkcKM3bFtsNWN9MDF4rfw", cents: 4700, originalCents: 14700 },
    downsell: { priceId: "price_1TAgkeKM3bFtsNWNYJx4Wl5C", cents: 700 },
    bump: { priceId: "price_1TAgkfKM3bFtsNWNpkdIpxnP", cents: 900 },
  },
  "shattered-masks": {
    book: { priceId: "price_1TAgkgKM3bFtsNWN6qa5b0l2", cents: 2700 },
    otm: { priceId: "price_1TAgkiKM3bFtsNWNzex0mRyv", cents: 4700, originalCents: 14700 },
    downsell: { priceId: "price_1TAgkjKM3bFtsNWNSc2QFKJG", cents: 700 },
    bump: { priceId: "price_1TAgkkKM3bFtsNWNNxdrchE4", cents: 900 },
  },
  "focused-driven-lifestyles": {
    book: { priceId: "price_1TAgklKM3bFtsNWN0Xe7y9KF", cents: 2700 },
    otm: { priceId: "price_1TAgkmKM3bFtsNWNGySVknpX", cents: 4700, originalCents: 14700 },
    downsell: { priceId: "price_1TAgkoKM3bFtsNWNu8ijMcoZ", cents: 700 },
    bump: { priceId: "price_1TAgkoKM3bFtsNWNnCuYVlWZ", cents: 900 },
  },
  "7-minute-success-journal": {
    book: { priceId: "price_1TAgkqKM3bFtsNWNtY9kCQm6", cents: 1900 },
    otm: { priceId: "price_1TAgkrKM3bFtsNWNhImUUgBv", cents: 3700, originalCents: 9700 },
    downsell: { priceId: "price_1TAgksKM3bFtsNWNph1Bgg3E", cents: 700 },
    bump: { priceId: "price_1TAgktKM3bFtsNWNqmd1sZXT", cents: 700 },
  },
  "harmony-in-the-hustle": {
    book: { priceId: "price_1TAgkvKM3bFtsNWNWeMqPWRL", cents: 2700 },
    otm: { priceId: "price_1TAgkwKM3bFtsNWNEYaljUbO", cents: 4700, originalCents: 14700 },
    downsell: { priceId: "price_1TAgkxKM3bFtsNWNLdTF5kc8", cents: 700 },
    bump: { priceId: "price_1TAgkyKM3bFtsNWNDF3LIpK0", cents: 900 },
  },
  "start-grow": {
    book: { priceId: "price_1TAgl5KM3bFtsNWNLHBSgWQr", cents: 2700 },
    otm: { priceId: "price_1TAgl6KM3bFtsNWNyJyuAUU9", cents: 4700, originalCents: 14700 },
    downsell: { priceId: "price_1TAgl7KM3bFtsNWNM8TWzChB", cents: 700 },
    bump: { priceId: "price_1TAgl9KM3bFtsNWNMTkZEMJU", cents: 900 },
  },
  "focused-driven-agency": {
    book: { priceId: "price_1TAglBKM3bFtsNWN5aL2vaS3", cents: 3700 },
    otm: { priceId: "price_1TAglCKM3bFtsNWNCNsX9unC", cents: 6700, originalCents: 29700 },
    // No downsell — Book a Call only
    bump: { priceId: "price_1TAglDKM3bFtsNWNiuNC1UIq", cents: 900 },
  },
  "focused-driven-ad-blueprint": {
    book: { priceId: "price_1TAtLPKM3bFtsNWNQjO8nprQ", cents: 3700 },
    otm: { priceId: "price_1TAtLRKM3bFtsNWNTLEwKygF", cents: 9700, originalCents: 29700 },
    // No downsell — Book a Call only
    bump: { priceId: "price_1TAtLVKM3bFtsNWNBRaec8sk", cents: 900 },
  },
  // From Bad Credit to Booming Business™
  "focusos-capital-credit-funding": {
    book: { priceId: "price_1TAtLXKM3bFtsNWNaBEo2M9d", cents: 4700 },
    otm: { priceId: "price_1TAtLZKM3bFtsNWNW8PdcyJ7", cents: 14700, originalCents: 49700 },
    // No downsell — Book a Call only
    bump: { priceId: "price_1TAtLcKM3bFtsNWNwPf5vLRY", cents: 900 },
  },
  // FOCUS Six Sigma™
  "focus-six-sigma": {
    book: { priceId: "price_1TAzNxKM3bFtsNWNOnu9asvI", cents: 4700 },
    otm: { priceId: "price_1TAzNyKM3bFtsNWN5ldefNQF", cents: 14700, originalCents: 49700 },
    downsell: { priceId: "price_1TAzNzKM3bFtsNWNlUrt2yXd", cents: 1700 },
    bump: { priceId: "price_1TAzNzKM3bFtsNWN86k9YZM9", cents: 900 },
  },
  // Ad Campaign Simulator™
  "ad-campaign-simulator": {
    book: { priceId: "price_1TB4b8KM3bFtsNWN6h8QYwQV", cents: 3700 },
    otm: { priceId: "price_1TB4b9KM3bFtsNWNGba8Wld7", cents: 9700, originalCents: 29700 },
    downsell: { priceId: "price_1TB4bBKM3bFtsNWN7NfyunLb", cents: 1700 },
    bump: { priceId: "price_1TB4bCKM3bFtsNWNLqz1TlcA", cents: 900 },
  },
  // The Story Casting Cheat Sheet™
  "story-casting-cheat-sheet": {
    book: { priceId: "price_1TBFxzKM3bFtsNWNqdoHduNG", cents: 2700 },
    otm: { priceId: "price_1TBFy2KM3bFtsNWNFr8InXDo", cents: 4700, originalCents: 14700 },
    downsell: { priceId: "price_1TBFy3KM3bFtsNWNC37KTPzC", cents: 700 },
    bump: { priceId: "price_1TBFy0KM3bFtsNWNJ3ea6XLg", cents: 900 },
  },
  // The 5S Diagnostic Starter™
  "5s-diagnostic-starter": {
    book: { priceId: "price_1TBFy4KM3bFtsNWNaGZwAgcT", cents: 3700 },
    otm: { priceId: "price_1TBFy7KM3bFtsNWNGeNcLypm", cents: 9700, originalCents: 29700 },
    downsell: { priceId: "price_1TBFy8KM3bFtsNWNH2MDNr0q", cents: 1700 },
    bump: { priceId: "price_1TBFy6KM3bFtsNWNYy5CPpeB", cents: 900 },
  },
  // The Mock Audit Survival Kit™
  "mock-audit-survival-kit": {
    book: { priceId: "price_1TBFy9KM3bFtsNWNJRUzQFt9", cents: 3700 },
    otm: { priceId: "price_1TBFyBKM3bFtsNWNVNgjxi8q", cents: 9700, originalCents: 29700 },
    downsell: { priceId: "price_1TBFyDKM3bFtsNWNKaXEruC4", cents: 1700 },
    bump: { priceId: "price_1TBFyBKM3bFtsNWNtsQf7VBq", cents: 900 },
  },
  // The Monetize Me Starter Map™
  "monetize-me-starter-map": {
    book: { priceId: "price_1TBGCpKM3bFtsNWNo0f1V3wj", cents: 2700 },
    otm: { priceId: "price_1TBGCsKM3bFtsNWNxlijXgEc", cents: 4700, originalCents: 14700 },
    downsell: { priceId: "price_1TBGCtKM3bFtsNWNMp6WfG3u", cents: 700 },
    bump: { priceId: "price_1TBGCqKM3bFtsNWNtmT8VwSB", cents: 900 },
  },
  // The FAST Sales Accelerator™
  "fast-sales-accelerator": {
    book: { priceId: "price_1TBGCvKM3bFtsNWNOBIIsJmD", cents: 2700 },
    otm: { priceId: "price_1TBGCxKM3bFtsNWNi0hoJK4x", cents: 4700, originalCents: 14700 },
    downsell: { priceId: "price_1TBGCyKM3bFtsNWN0R35dBBC", cents: 700 },
    bump: { priceId: "price_1TBGCwKM3bFtsNWNZgW8mssi", cents: 900 },
  },
  // The Speaker Launch Playbook™
  "speaker-launch-playbook": {
    book: { priceId: "price_1TBGCzKM3bFtsNWNaj0NQcCJ", cents: 2700 },
    otm: { priceId: "price_1TBGD2KM3bFtsNWNyLFcgAu9", cents: 4700, originalCents: 14700 },
    downsell: { priceId: "price_1TBGD3KM3bFtsNWNkXbbZMRf", cents: 700 },
    bump: { priceId: "price_1TBGD0KM3bFtsNWN1KLkgKtA", cents: 900 },
  },
  // The Business Audit Blueprint™
  "business-audit-blueprint": {
    book: { priceId: "price_1TBGD4KM3bFtsNWNT7JSi4ZG", cents: 3700 },
    otm: { priceId: "price_1TBGD6KM3bFtsNWN6hwzZuLo", cents: 9700, originalCents: 29700 },
    downsell: { priceId: "price_1TBGD8KM3bFtsNWNB5ulIbM5", cents: 1700 },
    bump: { priceId: "price_1TBGD5KM3bFtsNWNYrQpi0Cj", cents: 900 },
  },
  // The Clarity Roadmap Workbook™
  "clarity-roadmap-workbook": {
    book: { priceId: "price_1TBGD9KM3bFtsNWNeY8vhgxh", cents: 2700 },
    otm: { priceId: "price_1TBGDBKM3bFtsNWN3UTwrH3H", cents: 4700, originalCents: 14700 },
    downsell: { priceId: "price_1TBGDDKM3bFtsNWNoO374Izz", cents: 700 },
    bump: { priceId: "price_1TBGDAKM3bFtsNWNhZ9139KO", cents: 900 },
  },
  // The Engagement Pulse Scorecard™
  "engagement-pulse-scorecard": {
    book: { priceId: "price_1TBGDEKM3bFtsNWN1sULiKmD", cents: 2700 },
    otm: { priceId: "price_1TBGDGKM3bFtsNWNpagTJnVQ", cents: 4700, originalCents: 14700 },
    downsell: { priceId: "price_1TBGDHKM3bFtsNWNnLLgeD0g", cents: 700 },
    bump: { priceId: "price_1TBGDFKM3bFtsNWNMobwV3nI", cents: 900 },
  },
  // The Faith & Fraternity Field Guide™
  "faith-fraternity-field-guide": {
    book: { priceId: "price_1TBGDJKM3bFtsNWNead6SozQ", cents: 1900 },
    otm: { priceId: "price_1TBGDLKM3bFtsNWN1wFiWzrt", cents: 3700, originalCents: 9700 },
    downsell: { priceId: "price_1TBGDNKM3bFtsNWNwcsAI57S", cents: 700 },
    bump: { priceId: "price_1TBGDKKM3bFtsNWNz9OIGlbl", cents: 700 },
  },
  // The 5 Persona Quick-Type Quiz™
  "5-persona-quick-type-quiz": {
    book: { priceId: "price_1TBGDOKM3bFtsNWNgofzuFwa", cents: 2700 },
    otm: { priceId: "price_1TBGDRKM3bFtsNWNQJNrslhc", cents: 9700, originalCents: 29700 },
    downsell: { priceId: "price_1TBGDRKM3bFtsNWNWbvU6nuw", cents: 1700 },
    bump: { priceId: "price_1TBGDPKM3bFtsNWNXcuNUGSh", cents: 900 },
  },
  // The Rejection Advantage™ Starter Kit
  "rejection-advantage-starter-kit": {
    book: { priceId: "price_1TBi4kKM3bFtsNWNxhMS6Mfl", cents: 3700 },
    otm: { priceId: "price_1TBi4mKM3bFtsNWNjIAqo4Uf", cents: 9700, originalCents: 29700 },
    downsell: { priceId: "price_1TBi4nKM3bFtsNWNxM0kUiJC", cents: 1700 },
    bump: { priceId: "price_1TBi4lKM3bFtsNWNlcApTvcf", cents: 900 },
  },
  // Shattered Masks Transformation Program
  "shattered-masks-transformation": {
    book: { priceId: "price_1TBiAtKM3bFtsNWN3eeCMUyX", cents: 29700 },
    otm: { priceId: "price_1TBiAwKM3bFtsNWNkJPO8U2A", cents: 99700, originalCents: 199700 },
    bump: { priceId: "price_1TBi4lKM3bFtsNWNlcApTvcf", cents: 900 },
  },
  // Entrepreneur Courage Accelerator
  "entrepreneur-courage-accelerator": {
    book: { priceId: "price_1TBiAvKM3bFtsNWNRSBQ3Aq9", cents: 49700 },
    otm: { priceId: "price_1TBiAwKM3bFtsNWNkJPO8U2A", cents: 99700, originalCents: 199700 },
    downsell: { priceId: "price_1TBi4nKM3bFtsNWNxM0kUiJC", cents: 1700 },
    bump: { priceId: "price_1TBi4lKM3bFtsNWNlcApTvcf", cents: 900 },
  },
  // Prism Budget App
  "prism-budget": {
    book: { priceId: "price_1TCYv5KM3bFtsNWNINqPTZlg", cents: 1299 },
    otm: { priceId: "price_1TCYv4KM3bFtsNWNJlC6Ttrc", cents: 4700, originalCents: 14700 },
    // No downsell — Book a Demo Call only
    bump: { priceId: "price_1TCYv3KM3bFtsNWNyOoF6vVW", cents: 900 },
  },
};

export const formatCents = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
