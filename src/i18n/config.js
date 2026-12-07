export const SUPPORTED_LANGUAGES = ["ar", "en", "fr"];
export const LANGUAGE_META = {
  ar: { label: "العربية", nativeName: "العربية", dir: "rtl" },
  en: { label: "English", nativeName: "English", dir: "ltr" },
  fr: { label: "Français", nativeName: "Français", dir: "ltr" },
};
export const DEFAULT_LANGUAGE = "ar";
export const STORE_LANGUAGE_KEY = "sboy:store-language";
export const ADMIN_LANGUAGE_KEY = "sboy:admin-language";
export const STORE_DEFAULT_LANGUAGE_KEY = "sboy:default-store-language";
export const getLanguageDirection = (language) => LANGUAGE_META[language]?.dir || "rtl";
export const normalizeLanguage = (language) =>
  SUPPORTED_LANGUAGES.includes(language) ? language : DEFAULT_LANGUAGE;

export function setDefaultStoreLanguage(language) {
  const normalized = normalizeLanguage(language);
  try { localStorage.setItem(STORE_DEFAULT_LANGUAGE_KEY, normalized); } catch { /* storage may be unavailable */ }
  return normalized;
}
