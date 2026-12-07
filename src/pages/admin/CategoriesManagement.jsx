import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { FiLayers, FiRefreshCw, FiSave, FiAlertCircle, FiCheckCircle } from "react-icons/fi";
import AdminHeader from "../../components/admin/AdminHeader";
import AdminSidebar from "../../components/admin/AdminSidebar";
import Loading from "../../components/common/Loading";
import { API_ROOT } from "../../config/api";
import { useI18n } from "../../i18n/I18nProvider";

const LANGUAGES = ["ar", "en", "fr"];
const emptyTranslations = () => ({ ar: "", en: "", fr: "" });

export default function CategoriesManagement() {
  const { language, isRTL } = useI18n();
  const copy = useMemo(() => ({
    ar: { title: "ترجمة الفئات", subtitle: "إدارة أسماء الفئات والفئات الفرعية عبر اللغات الثلاث", categories: "الفئات", subcategories: "الفئات الفرعية", products: "منتج", save: "حفظ الترجمات", refresh: "تحديث", loading: "جارٍ تحميل الفئات…", empty: "لا توجد فئات مرتبطة بمنتجات حالياً", success: "تم حفظ الترجمات وتحديث المنتجات المرتبطة", error: "تعذر تنفيذ العملية. تحقق من الاتصال والصلاحيات.", fallback: "الاسم الأساسي", noTranslation: "لم تتم إضافة ترجمة بعد", category: "الفئة", subcategory: "الفئة الفرعية" },
    en: { title: "Category translations", subtitle: "Manage category and subcategory names in all three languages", categories: "Categories", subcategories: "Subcategories", products: "products", save: "Save translations", refresh: "Refresh", loading: "Loading categories…", empty: "No categories are currently linked to products", success: "Translations saved and linked products updated", error: "The operation failed. Check your connection and permissions.", fallback: "Primary name", noTranslation: "No translation added yet", category: "Category", subcategory: "Subcategory" },
    fr: { title: "Traductions des catégories", subtitle: "Gérez les noms des catégories et sous-catégories dans les trois langues", categories: "Catégories", subcategories: "Sous-catégories", products: "produits", save: "Enregistrer les traductions", refresh: "Actualiser", loading: "Chargement des catégories…", empty: "Aucune catégorie n’est actuellement liée à un produit", success: "Traductions enregistrées et produits associés mis à jour", error: "Opération impossible. Vérifiez la connexion et les autorisations.", fallback: "Nom principal", noTranslation: "Aucune traduction ajoutée", category: "Catégorie", subcategory: "Sous-catégorie" },
  }), [language]);
  const text = copy[language] || copy.ar;
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState("");
  const [notice, setNotice] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_ROOT}/products/categories`, { withCredentials: true });
      const nextCategories = response.data?.categories || [];
      const nextSubcategories = response.data?.subcategories || [];
      setCategories(nextCategories);
      setSubcategories(nextSubcategories);
      const nextDrafts = {};
      nextCategories.forEach((item) => { nextDrafts[`category:${item.id}`] = { ...emptyTranslations(), ...(item.translations?.name || {}) }; });
      nextSubcategories.forEach((item) => { nextDrafts[`subcategory:${item.categoryId}:${item.id}`] = { ...emptyTranslations(), ...(item.translations?.name || {}) }; });
      setDrafts(nextDrafts);
      setNotice(null);
    } catch (error) {
      setNotice({ type: "error", message: error.response?.data?.message || text.error });
    } finally { setLoading(false); }
  }, [text.error]);

  useEffect(() => { load(); }, [load]);

  const updateDraft = (key, lang, value) => setDrafts((current) => ({ ...current, [key]: { ...(current[key] || emptyTranslations()), [lang]: value } }));

  const save = async (type, item) => {
    const key = type === "category" ? `category:${item.id}` : `subcategory:${item.categoryId}:${item.id}`;
    setSavingKey(key);
    setNotice(null);
    try {
      const url = type === "category"
        ? `${API_ROOT}/products/admin/categories/${encodeURIComponent(item.id)}/translations`
        : `${API_ROOT}/products/admin/subcategories/${encodeURIComponent(item.id)}/translations`;
      const payload = { translations: drafts[key] || emptyTranslations() };
      if (type === "subcategory") payload.categoryId = item.categoryId;
      await axios.patch(url, payload, { withCredentials: true });
      setNotice({ type: "success", message: text.success });
      await load();
    } catch (error) {
      setNotice({ type: "error", message: error.response?.data?.message || text.error });
    } finally { setSavingKey(""); }
  };

  const renderEditor = (type, item) => {
    const key = type === "category" ? `category:${item.id}` : `subcategory:${item.categoryId}:${item.id}`;
    return (
      <article className="taxonomy-editor" key={key}>
        <div className="taxonomy-editor__head">
          <div><strong>{item.name}</strong><small>{item.productCount || 0} {text.products} · {item.slug || item.id}</small></div>
          <button type="button" className="taxonomy-save" onClick={() => save(type, item)} disabled={savingKey === key}>
            <FiSave /> {savingKey === key ? "…" : text.save}
          </button>
        </div>
        <div className="taxonomy-fields">
          {LANGUAGES.map((lang) => (
            <label key={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
              <span>{lang.toUpperCase()}</span>
              <input value={drafts[key]?.[lang] || ""} onChange={(event) => updateDraft(key, lang, event.target.value)} placeholder={`${text.fallback}: ${item.name}`} />
            </label>
          ))}
        </div>
      </article>
    );
  };

  if (loading && !categories.length) return <div className="admin-layout" dir={isRTL ? "rtl" : "ltr"}><AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} /><main className="admin-main"><AdminHeader onMenuClick={() => setSidebarOpen(true)} /><Loading /></main></div>;

  return (
    <div className="admin-layout" dir={isRTL ? "rtl" : "ltr"}>
      <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main className="admin-main">
        <AdminHeader onMenuClick={() => setSidebarOpen(true)} />
        <section className="taxonomy-page">
          <div className="taxonomy-title"><div><span><FiLayers /> SBOY · TAXONOMY</span><h1>{text.title}</h1><p>{text.subtitle}</p></div><button type="button" onClick={load}><FiRefreshCw /> {text.refresh}</button></div>
          {notice && <div className={`taxonomy-notice taxonomy-notice--${notice.type}`}>{notice.type === "success" ? <FiCheckCircle /> : <FiAlertCircle />}{notice.message}</div>}
          {loading ? <Loading /> : categories.length === 0 ? <div className="taxonomy-empty">{text.empty}</div> : <>
            <h2>{text.categories} <small>({categories.length})</small></h2>
            <div className="taxonomy-list">{categories.map((item) => renderEditor("category", item))}</div>
            <h2>{text.subcategories} <small>({subcategories.length})</small></h2>
            <div className="taxonomy-list">{subcategories.map((item) => <div key={`${item.categoryId}:${item.id}`}><small className="taxonomy-parent">{categories.find((category) => String(category.id) === String(item.categoryId))?.name || text.category}</small>{renderEditor("subcategory", item)}</div>)}</div>
          </>}
        </section>
      </main>
      <style>{`.taxonomy-page{padding:28px;max-width:1200px;margin:auto;color:var(--admin-text,#182235)}.taxonomy-title{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-bottom:24px}.taxonomy-title span{display:flex;align-items:center;gap:8px;color:#64748b;font-size:12px;font-weight:700;letter-spacing:.08em}.taxonomy-title h1{font-size:28px;margin:10px 0 6px}.taxonomy-title p{margin:0;color:#718096}.taxonomy-title button,.taxonomy-save{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:1px solid #dce3ed;border-radius:10px;padding:10px 14px;background:#fff;color:#24324a;font-weight:650;cursor:pointer}.taxonomy-page h2{font-size:18px;margin:28px 0 14px}.taxonomy-page h2 small{color:#8792a3;font-weight:500}.taxonomy-list{display:grid;gap:12px}.taxonomy-editor{border:1px solid #e2e8f0;border-radius:14px;background:#fff;padding:18px;box-shadow:0 4px 18px #10213b08}.taxonomy-editor__head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}.taxonomy-editor__head strong{display:block;font-size:15px}.taxonomy-editor__head small,.taxonomy-parent{display:block;color:#7b8798;margin-top:5px;font-size:12px}.taxonomy-fields{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.taxonomy-fields label{display:grid;gap:7px;font-size:11px;font-weight:800;color:#66748a}.taxonomy-fields input{width:100%;min-width:0;border:1px solid #dce3ed;border-radius:9px;padding:11px 12px;font:inherit;font-size:13px;outline:none}.taxonomy-fields input:focus{border-color:#6478f5;box-shadow:0 0 0 3px #6478f51c}.taxonomy-notice{display:flex;align-items:center;gap:9px;padding:12px 14px;border-radius:10px;margin:12px 0}.taxonomy-notice--success{background:#ecfdf3;color:#087443}.taxonomy-notice--error{background:#fff1f0;color:#b42318}.taxonomy-empty{padding:40px;text-align:center;background:#fff;border:1px dashed #cbd5e1;border-radius:14px;color:#64748b}.taxonomy-parent{margin:16px 4px 6px}@media(max-width:720px){.taxonomy-page{padding:18px 14px}.taxonomy-title{align-items:flex-start;flex-direction:column}.taxonomy-fields{grid-template-columns:1fr}.taxonomy-editor__head{align-items:flex-start;flex-direction:column}.taxonomy-save{width:100%}}`}</style>
    </div>
  );
}
