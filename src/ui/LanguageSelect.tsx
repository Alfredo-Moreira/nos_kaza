// The language menu, shared by the landing page and the viewer. It appears once the site has
// two languages. Each language is listed by its own name; a draft translation (Kriolu, until
// the family confirms it) says so in a short note under the menu.
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { chooseLanguage, languageInfo, languages } from "../i18n";

export function LanguageSelect({ className }: { className: string }) {
  const { t, i18n } = useTranslation();
  const noteId = useId();
  if (languages.length < 2) return null;
  const current = languageInfo(i18n.resolvedLanguage);
  return (
    <div className={`lang-pick ${className}`}>
      <label>
        <span className="sr-only">{t("ui.language")}</span>
        <select value={current.code} onChange={(e) => chooseLanguage(e.target.value)} aria-describedby={current.draft ? noteId : undefined}>
          {languages.map((l) => <option key={l.code} value={l.code} lang={l.code}>{l.label}</option>)}
        </select>
      </label>
      {current.draft && <small id={noteId} className="lang-draft">{t("ui.languageDraft")}</small>}
    </div>
  );
}
