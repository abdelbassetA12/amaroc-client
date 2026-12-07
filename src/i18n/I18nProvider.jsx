import axios from "axios";
import { API_ROOT } from "../config/api";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { DEFAULT_LANGUAGE, STORE_LANGUAGE_KEY, ADMIN_LANGUAGE_KEY, STORE_DEFAULT_LANGUAGE_KEY, normalizeLanguage, getLanguageDirection } from "./config";
import arCommon from "./locales/ar/common.json";
import enCommon from "./locales/en/common.json";
import frCommon from "./locales/fr/common.json";
import arNavigation from "./locales/ar/navigation.json";
import enNavigation from "./locales/en/navigation.json";
import frNavigation from "./locales/fr/navigation.json";
import arHome from "./locales/ar/home.json";
import arAbout from "./locales/ar/about.json";
import arShipping from "./locales/ar/shipping.json";
import arReturns from "./locales/ar/returns.json";
import arPrivacy from "./locales/ar/privacy.json";
import arAccount from "./locales/ar/account.json";
import arFavorites from "./locales/ar/favorites.json";
import arCart from "./locales/ar/cart.json";
import arFooter from "./locales/ar/footer.json";
import arTopbar from "./locales/ar/topbar.json";
import arAdmin from "./locales/ar/admin.json";
import enHome from "./locales/en/home.json";
import enAbout from "./locales/en/about.json";
import enShipping from "./locales/en/shipping.json";
import enReturns from "./locales/en/returns.json";
import enPrivacy from "./locales/en/privacy.json";
import enAccount from "./locales/en/account.json";
import enFavorites from "./locales/en/favorites.json";
import enCart from "./locales/en/cart.json";
import enFooter from "./locales/en/footer.json";
import enTopbar from "./locales/en/topbar.json";
import enAdmin from "./locales/en/admin.json";
import frHome from "./locales/fr/home.json";
import frAbout from "./locales/fr/about.json";
import frShipping from "./locales/fr/shipping.json";
import frReturns from "./locales/fr/returns.json";
import frPrivacy from "./locales/fr/privacy.json";
import frAccount from "./locales/fr/account.json";
import frFavorites from "./locales/fr/favorites.json";
import frCart from "./locales/fr/cart.json";
import frFooter from "./locales/fr/footer.json";
import frTopbar from "./locales/fr/topbar.json";
import frAdmin from "./locales/fr/admin.json";
import arStorePages from "./locales/ar/storePages.json";
import enStorePages from "./locales/en/storePages.json";
import frStorePages from "./locales/fr/storePages.json";

const dictionaries = {
  ar: { common: arCommon, navigation: arNavigation, home: arHome, about: arAbout, shipping: arShipping, returns: arReturns, privacy: arPrivacy, account: arAccount, favorites: arFavorites, cart: arCart, footer: arFooter, topbar: arTopbar, admin: arAdmin, storePages: arStorePages },
  en: { common: enCommon, navigation: enNavigation, home: enHome, about: enAbout, shipping: enShipping, returns: enReturns, privacy: enPrivacy, account: enAccount, favorites: enFavorites, cart: enCart, footer: enFooter, topbar: enTopbar, admin: enAdmin, storePages: enStorePages },
  fr: { common: frCommon, navigation: frNavigation, home: frHome, about: frAbout, shipping: frShipping, returns: frReturns, privacy: frPrivacy, account: frAccount, favorites: frFavorites, cart: frCart, footer: frFooter, topbar: frTopbar, admin: frAdmin, storePages: frStorePages },
};
const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin") || location.pathname.startsWith("/product-preview/");
  const storageKey = isAdmin ? ADMIN_LANGUAGE_KEY : STORE_LANGUAGE_KEY;
  const [storeLanguage, setStoreLanguage] = useState(() => {
    try { return normalizeLanguage(localStorage.getItem(STORE_LANGUAGE_KEY) || localStorage.getItem(STORE_DEFAULT_LANGUAGE_KEY) || DEFAULT_LANGUAGE); }
    catch { return DEFAULT_LANGUAGE; }
  });
  const [adminLanguage, setAdminLanguage] = useState(() => {
    try { return normalizeLanguage(localStorage.getItem(ADMIN_LANGUAGE_KEY) || DEFAULT_LANGUAGE); }
    catch { return DEFAULT_LANGUAGE; }
  });
  useEffect(() => {
    let active = true;
    const hasExplicitPreference = () => {
      try { return Boolean(localStorage.getItem(STORE_LANGUAGE_KEY)); }
      catch { return true; }
    };
    if (!API_ROOT || hasExplicitPreference()) return () => { active = false; };
    axios.get(`${API_ROOT}/settings/store-language`, { timeout: 8000 })
      .then(({ data }) => {
        if (!active || hasExplicitPreference()) return;
        const nextLanguage = normalizeLanguage(data?.defaultLanguage);
        setStoreLanguage(nextLanguage);
        try { localStorage.setItem(STORE_DEFAULT_LANGUAGE_KEY, nextLanguage); } catch { /* storage may be unavailable */ }
        window.dispatchEvent(new CustomEvent("sboy:language-change", { detail: { language: nextLanguage, scope: "store" } }));
      })
      .catch(() => { /* Arabic remains the safe first-visit fallback. */ });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    const handleDefaultLanguageUpdate = (event) => {
      try {
        if (localStorage.getItem(STORE_LANGUAGE_KEY)) return;
        const nextLanguage = normalizeLanguage(event.detail?.language);
        localStorage.setItem(STORE_DEFAULT_LANGUAGE_KEY, nextLanguage);
        setStoreLanguage(nextLanguage);
        window.dispatchEvent(new CustomEvent("sboy:language-change", { detail: { language: nextLanguage, scope: "store" } }));
      } catch { /* storage may be unavailable */ }
    };
    window.addEventListener("sboy:default-store-language-change", handleDefaultLanguageUpdate);
    return () => window.removeEventListener("sboy:default-store-language-change", handleDefaultLanguageUpdate);
  }, []);
  const language = isAdmin ? adminLanguage : storeLanguage;
  const setLanguage = useCallback((next) => {
    const normalized = normalizeLanguage(next);
    try { localStorage.setItem(storageKey, normalized); } catch { /* storage may be unavailable */ }
    (isAdmin ? setAdminLanguage : setStoreLanguage)(normalized);
  }, [isAdmin, storageKey]);
  useEffect(() => {
    const direction = getLanguageDirection(language);
    document.documentElement.lang = language;
    document.documentElement.dir = direction;
    document.documentElement.dataset.language = language;
    document.documentElement.dataset.direction = direction;
    axios.defaults.headers.common["Accept-Language"] = language;
  }, [language]);
  const t = useCallback((key, namespace = "common") => {
    const rawKey = String(key);
    let group = namespace;
    let path = rawKey;
    if (rawKey.includes(":")) {
      [group, path] = rawKey.split(/:(.*)/s).filter((part) => part !== undefined);
    } else {
      const [candidate, ...rest] = rawKey.split(".");
      if (rest.length && dictionaries[language]?.[candidate]) {
        group = candidate;
        path = rest.join(".");
      }
    }
    const parts = path.split(".");
    const value = parts.reduce((obj, part) => obj?.[part], dictionaries[language]?.[group]);
    if (value !== undefined && value !== null) return value;
    const fallback = parts.reduce((obj, part) => obj?.[part], dictionaries.en?.[group]);
    if (import.meta.env.DEV) console.warn(`[i18n] Missing translation: ${language}.${group}.${path}`);
    return fallback !== undefined && fallback !== null ? fallback : "";
  }, [language]);
  const value = useMemo(() => ({ language, setLanguage, t, isRTL: getLanguageDirection(language) === "rtl", isAdmin }), [language, setLanguage, t, isAdmin]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) throw new Error("useI18n must be used within I18nProvider");
  return context;
}
