// The site's languages. English is the source; Kriolu (Kabuverdianu, Santiago variety in
// ALUPEC spelling) is a draft until Mom and Dad confirm it (docs/i18n/kriolu-glossary.md).
// Any key missing from a translation falls back to English.
//
// The language the site opens in (detect.ts): ?lng=<code> in the URL, else the one chosen
// before in the language menu (localStorage), else the browser's first language we have
// (kea or any Portuguese -> Kriolu), else English. <html lang> always follows the current language.
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { pickLanguage, siteLanguage } from "./detect";
import en from "./locales/en.json";
import kea from "./locales/kea.json";

export interface Language {
  code: string;
  /** The language's name in itself, as the language menu shows it. */
  label: string;
  /** Locales for numbers (Intl), best first: browsers without Kriolu data use Cabo Verde's Portuguese. */
  intl: string[];
  /** A translation still waiting for the family to confirm it: the menu says so. */
  draft?: boolean;
}

export const languages: Language[] = [
  { code: "en", label: "English", intl: ["en"] },
  { code: "kea", label: "Kriolu", intl: ["kea-CV", "pt-CV"], draft: true },
];

export const FALLBACK = "en";
const STORE_KEY = "nk.language";
const codes = languages.map((l) => l.code);

export const languageInfo = (code: string | undefined): Language =>
  languages.find((l) => l.code === code) ?? languages.find((l) => l.code === FALLBACK)!;

function readStored(): string | null {
  try {
    return window.localStorage.getItem(STORE_KEY);
  } catch {
    return null; // private mode or blocked storage: just don't remember
  }
}

function store(code: string) {
  try {
    window.localStorage.setItem(STORE_KEY, code);
  } catch {
    // not remembered this time; the choice still applies to this visit
  }
}

const query = new URLSearchParams(window.location.search).get("lng");
const initial = pickLanguage({ query, stored: readStored(), browser: navigator.languages ?? [navigator.language] }, codes, FALLBACK);
// A link that names its language (?lng=kea) counts as a choice: remember it.
const linked = query ? siteLanguage(query, codes) : undefined;
if (linked) store(linked);

/** The page's own language attributes and description, in the current language. */
function applyToDocument(code: string) {
  document.documentElement.lang = code;
  document.querySelector('meta[name="description"]')?.setAttribute("content", i18n.t("app.description"));
}

i18n.on("languageChanged", applyToDocument);

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, kea: { translation: kea } },
  lng: initial,
  fallbackLng: FALLBACK,
  supportedLngs: codes,
  // An empty string in a translation means "not translated yet": show the English instead.
  returnEmptyString: false,
  interpolation: { escapeValue: false },
});

/** Switches the language from the language menu, and remembers the choice for next time. */
export function chooseLanguage(code: string) {
  if (!codes.includes(code)) return;
  store(code);
  void i18n.changeLanguage(code);
}

export default i18n;
