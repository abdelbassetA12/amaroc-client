import { LANGUAGE_META, SUPPORTED_LANGUAGES } from "./config";
import { useI18n } from "./I18nProvider";

export default function LanguageSwitcher({ className = "", compact = false, scope }) {
  const { language, setLanguage, t } = useI18n();
  const currentLanguage = language;
  return (
    <label className={`sboy-language-switcher ${className}`} aria-label={t("language")}>
      {!compact && <span className="sboy-language-switcher__label">{t("language")}</span>}
      <select
        value={currentLanguage}
        onChange={(event) => {
          setLanguage(event.target.value);
          if (typeof window !== "undefined") {
            window.dispatchEvent(new CustomEvent("sboy:language-change", { detail: { language: event.target.value, scope: scope || "current" } }));
          }
        }}
        aria-label={t("language")}
        title={t("language")}
        data-language-scope={scope || "current"}
      >
        {SUPPORTED_LANGUAGES.map((code) => (
          <option value={code} key={code}>{LANGUAGE_META[code].nativeName}</option>
        ))}
      </select>
    </label>
  );
}
