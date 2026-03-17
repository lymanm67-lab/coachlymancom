/**
 * Skip to main content link for keyboard/screen reader users
 * Invisible until focused, then appears at top of viewport
 */
export default function SkipToContent() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[9999] focus:bg-accent focus:text-accent-foreground focus:px-4 focus:py-2 focus:rounded-lg focus:text-sm focus:font-bold focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-accent/50"
    >
      Skip to main content
    </a>
  );
}
