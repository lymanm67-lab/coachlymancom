/**
 * Content key namespaces and merge helper.
 *
 * Kept free of component imports so both the templates and the content hooks
 * can use it without creating an import cycle.
 */

export const EBN_NS = "newsletter.ebn";
export const WEEKLY_NS = "newsletter.weekly";

/**
 * Merge stored overrides over a defaults object for one namespace.
 * Blank overrides fall back to the default so a section is never empty.
 */
export function mergeNamespace<T extends Record<string, string>>(
  namespace: string,
  defaults: T,
  overrides: Record<string, string>,
): T {
  const out = { ...defaults };
  for (const name of Object.keys(defaults)) {
    const stored = overrides[`${namespace}.${name}`];
    if (typeof stored === "string" && stored.trim() !== "") {
      (out as Record<string, string>)[name] = stored;
    }
  }
  return out;
}
