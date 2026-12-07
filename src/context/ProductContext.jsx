import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import axios from "axios";
import { API_ROOT } from "../config/api";

const ProductContext = createContext(null);

const extractProducts = (payload) => {
  const candidates = [
    payload?.products,
    payload?.data?.products,
    payload?.data,
    payload?.items,
    payload,
  ];
  return candidates.find(Array.isArray) || null;
};

export function ProductProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [language, setLanguage] = useState(() => {
    try { return localStorage.getItem("sboy:store-language") || localStorage.getItem("sboy:default-store-language") || "ar"; }
    catch { return "ar"; }
  });
  const localizedProducts = useMemo(() => products.map((product) => {
    const translations = product?.translations || {};
    const pick = (field, fallback) => {
      const candidate = translations?.[field]?.[language];
      if (Array.isArray(candidate)) return candidate.length ? candidate : fallback;
      return candidate || fallback;
    };
    return {
      ...product,
      name: pick("name", product.name),
      description: pick("description", product.description),
      shortDescription: pick("shortDescription", product.shortDescription),
      brand: pick("brand", product.brand),
      category: product.category ? { ...product.category, name: pick("categoryName", product.category.name) } : product.category,
      subcategory: product.subcategory ? { ...product.subcategory, name: pick("subcategoryName", product.subcategory.name) } : product.subcategory,
      tags: pick("tags", product.tags || []),
      features: pick("features", product.features || []),
      colors: pick("colors", product.colors || []),
      sizes: pick("sizes", product.sizes || []),
      seo: product.seo ? {
        ...product.seo,
        title: translations?.seo?.title?.[language] || product.seo.title,
        description: translations?.seo?.description?.[language] || product.seo.description,
        keywords: translations?.seo?.keywords?.[language]?.length ? translations.seo.keywords[language] : product.seo.keywords,
      } : product.seo,
      details: product.details ? { ...product.details, material: pick("material", product.details.material) } : product.details,
      careInstructions: pick("careInstructions", product.careInstructions || []),
      localized: { ...(product.localized || {}), language },
    };
  }), [products, language]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastFetchedAt, setLastFetchedAt] = useState(null);

  const fetchProducts = useCallback(async () => {
    if (!API_ROOT) {
      setError("عنوان الخادم غير مضبوط. أضف VITE_API_URL إلى إعدادات نشر الواجهة.");
      setLoading(false);
      return [];
    }

    setLoading(true);
    setError(null);

    try {
      // The backend supports pagination (maximum 100 items per page).
      // Fetch every page so products beyond page one are not silently omitted.
      const firstResponse = await axios.get(`${API_ROOT}/products`, {
        params: { deleted: false, page: 1, limit: 100, sort: "-createdAt" },
        withCredentials: true,
        timeout: 20000,
      });

      const firstPayload = firstResponse.data;
      const firstProducts = extractProducts(firstPayload);

      if (!firstResponse.data?.success || !firstProducts) {
        throw new Error(
          firstResponse.data?.message ||
          "استجابة المنتجات من الخادم لا تحتوي على مصفوفة products بالشكل المتوقع."
        );
      }

      let allProducts = [...firstProducts];
      const pagination = firstPayload?.pagination;

      if (pagination?.pages && pagination.pages > 1) {
        const remainingPages = await Promise.all(
          Array.from({ length: pagination.pages - 1 }, (_, index) =>
            axios.get(`${API_ROOT}/products`, {
              params: {
                deleted: false,
                page: index + 2,
                limit: 100,
                sort: "-createdAt",
              },
              withCredentials: true,
              timeout: 20000,
            })
          )
        );

        for (const response of remainingPages) {
          const pageProducts = extractProducts(response.data);
          if (!response.data?.success || !pageProducts) {
            throw new Error("تعذر قراءة إحدى صفحات المنتجات من الخادم.");
          }
          allProducts = allProducts.concat(pageProducts);
        }
      }

      // Do not fabricate or replace backend data. Only discard deleted records.
      const visibleRecords = allProducts.filter(
        (product) => product && product.isDeleted !== true
      );

      setProducts(visibleRecords);
      setLastFetchedAt(new Date().toISOString());
      return visibleRecords;
    } catch (err) {
      console.error("[SBOY] Product API request failed:", {
        url: `${API_ROOT}/products`,
        status: err.response?.status,
        response: err.response?.data,
        message: err.message,
      });

      const message = err.response?.data?.message || err.message;
      setError(
        err.code === "ERR_NETWORK"
          ? `تعذر الاتصال بخادم المنتجات (${API_ROOT}). تحقق من VITE_API_URL وإعدادات CORS في الخادم.`
          : message || "تعذر جلب المنتجات من الخادم."
      );
      // Preserve already-loaded data if a refresh fails.
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    const handleLanguageChange = (event) => {
      if (event.detail?.scope === "admin") return;
      setLanguage(event.detail?.language || "ar");
    };
    window.addEventListener("sboy:language-change", handleLanguageChange);
    return () => window.removeEventListener("sboy:language-change", handleLanguageChange);
  }, []);

  return (
    <ProductContext.Provider
      value={{
        products: localizedProducts,
        loading,
        error,
        lastFetchedAt,
        refreshProducts: fetchProducts,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error("useProducts must be used inside ProductProvider");
  }
  return context;
}
