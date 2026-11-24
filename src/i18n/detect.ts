// Which language the site opens in. Kept free of imports (and of the browser) so it can be
// unit-tested directly with node (tests/i18n-kea.test.ts); index.ts feeds it the real inputs.

export interface LanguageInputs {
  /** The `lng` URL parameter (e.g. a link sent as ?lng=kea), if any. */
  query?: string | null;
  /** The language chosen earlier in the language menu (localStorage), if any. */
  stored?: string | null;
  /** The browser's preferred languages, most wanted first (navigator.languages). */
  browser?: readonly string[];
}

/**
 * Maps a browser language tag to a site language: Kriolu for `kea` (any region) and for
 * Portuguese as written in Cabo Verde (`pt-CV`), English for any `en`. Anything else
 * (including plain `pt`) is not ours.
 */
export function siteLanguage(tag: string, supported: readonly string[]): string | undefined {
  const t = tag.trim().toLowerCase().replace(/_/g, "-");
  const exact = supported.find((code) => code.toLowerCase() === t);
  if (exact) return exact;
  if (t === "pt-cv" && supported.includes("kea")) return "kea";
  const base = t.split("-")[0];
  return supported.find((code) => code.toLowerCase() === base);
}

/**
 * The language to open in, in this order: a supported `?lng=`, the language chosen before,
 * then the first of the browser's languages that the site has. Otherwise the fallback.
 */
export function pickLanguage(inputs: LanguageInputs, supported: readonly string[], fallback: string): string {
  const own = (code: string | null | undefined) => (code && supported.includes(code) ? code : undefined);
  const query = inputs.query ? siteLanguage(inputs.query, supported) : undefined;
  if (query) return query;
  const stored = own(inputs.stored);
  if (stored) return stored;
  for (const tag of inputs.browser ?? []) {
    const lng = siteLanguage(tag, supported);
    if (lng) return lng;
  }
  return fallback;
}
