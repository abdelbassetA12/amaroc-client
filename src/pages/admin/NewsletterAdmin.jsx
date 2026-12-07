import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { FiMail, FiUsers, FiSend, FiPlus, FiRefreshCw, FiCheckCircle, FiAlertCircle } from "react-icons/fi";
import AdminHeader from "../../components/admin/AdminHeader";
import AdminSidebar from "../../components/admin/AdminSidebar";
import { API_BASE } from "../../config/api";
import { useI18n } from "../../i18n/I18nProvider";

const api = `${API_BASE}/api/newsletter`;
const emptyTranslation = { title: "", subject: "", preheader: "", message: "", offerLabel: "" };
const initialForm = {
  title: "", subject: "", preheader: "", message: "", offerLabel: "", discountCode: "", audience: "all", productIds: [],
  translations: { ar: { ...emptyTranslation }, en: { ...emptyTranslation }, fr: { ...emptyTranslation } },
};

export default function NewsletterAdmin() {
  const { t, isRTL } = useI18n();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [overview, setOverview] = useState({ stats: { total: 0, active: 0, unsubscribed: 0 }, subscribers: [], campaigns: [] });
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sendingId, setSendingId] = useState("");
  const [notice, setNotice] = useState({ type: "", message: "" });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [overviewResponse, productsResponse] = await Promise.all([
        axios.get(`${api}/admin/overview`, { withCredentials: true, timeout: 15000 }),
        axios.get(`${API_BASE}/api/products`, {
          params: { deleted: false, page: 1, limit: 100, published: true, active: true, sort: "-createdAt" },
          withCredentials: true,
          timeout: 15000,
        }),
      ]);
      setOverview({
        stats: overviewResponse.data?.stats || { total: 0, active: 0, unsubscribed: 0 },
        subscribers: overviewResponse.data?.subscribers || [],
        campaigns: overviewResponse.data?.campaigns || [],
      });
      const list = productsResponse.data?.products || productsResponse.data?.data?.products || [];
      setProducts(Array.isArray(list) ? list.filter((item) => item?.status?.active && item?.status?.published && !item?.isDeleted) : []);
      setNotice({ type: "", message: "" });
    } catch (error) {
      setNotice({ type: "error", message: error.response?.data?.message || "تعذر تحميل بيانات النشرة. تحقق من اتصال الخادم وجلسة الإدارة." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const selectedCount = form.productIds.length;
  const campaigns = useMemo(() => overview.campaigns || [], [overview.campaigns]);

  const update = (field, value) => setForm((previous) => ({ ...previous, [field]: value }));
  const updateTranslation = (language, field, value) => setForm((previous) => ({
    ...previous,
    translations: {
      ...previous.translations,
      [language]: { ...previous.translations[language], [field]: value },
    },
  }));
  const toggleProduct = (id) => setForm((previous) => ({
    ...previous,
    productIds: previous.productIds.includes(id)
      ? previous.productIds.filter((item) => item !== id)
      : previous.productIds.length < 8 ? [...previous.productIds, id] : previous.productIds,
  }));

  const createCampaign = async (event) => {
    event.preventDefault();
    setSaving(true);
    setNotice({ type: "", message: "" });
    try {
      const response = await axios.post(`${api}/admin/campaigns`, form, { withCredentials: true, timeout: 20000 });
      setNotice({ type: "success", message: response.data?.message || "تم حفظ الحملة كمسودة." });
      setForm(initialForm);
      await loadData();
    } catch (error) {
      setNotice({ type: "error", message: error.response?.data?.message || "تعذر حفظ الحملة." });
    } finally {
      setSaving(false);
    }
  };

  const sendCampaign = async (campaign) => {
    if (!window.confirm(`إرسال "${campaign.subject}" إلى جميع المشتركين النشطين؟ لا يمكن التراجع عن الإرسال.`)) return;
    setSendingId(campaign._id);
    setNotice({ type: "", message: "" });
    try {
      const response = await axios.post(`${api}/admin/campaigns/${campaign._id}/send`, {}, { withCredentials: true, timeout: 180000 });
      setNotice({ type: "success", message: response.data?.message || "انتهى إرسال الحملة." });
      await loadData();
    } catch (error) {
      setNotice({ type: "error", message: error.response?.data?.message || "تعذر إرسال الحملة. تحقق من إعدادات البريد في الخادم." });
      await loadData();
    } finally {
      setSendingId("");
    }
  };

  return (
    <div className="newsletter-admin-page" dir={isRTL ? "rtl" : "ltr"}>
      <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="newsletter-admin-content">
        <AdminHeader title={t("admin.newsletter")} breadcrumb="ADMIN / MARKETING" onMenuClick={() => setSidebarOpen(true)} />
        <main className="newsletter-admin-main">
          <div className="newsletter-admin-heading">
            <div><span>{t("admin.marketingEmail")}</span><h1>{t("admin.newsletterCampaigns")}</h1><p>{t("admin.newsletterDescription")}</p></div>
            <button type="button" onClick={loadData} disabled={loading}><FiRefreshCw /> {t("admin.refresh")}</button>
          </div>

          {notice.message && <div className={`newsletter-notice ${notice.type}`}><FiAlertCircle />{notice.message}</div>}

          <section className="newsletter-stats">
            <article><FiUsers /><span>{t("admin.allSubscribers")}</span><strong>{overview.stats.total}</strong></article>
            <article><FiCheckCircle /><span>{t("admin.activeSubscribers")}</span><strong>{overview.stats.active}</strong></article>
            <article><FiMail /><span>{t("admin.unsubscribed")}</span><strong>{overview.stats.unsubscribed}</strong></article>
          </section>

          <section className="newsletter-admin-grid">
            <form className="newsletter-panel newsletter-campaign-form" onSubmit={createCampaign}>
              <div className="newsletter-panel-title"><div><span>{t("admin.createCampaign")}</span><h2><FiPlus /> {t("admin.newNewsletter")}</h2></div><small>{t("admin.draftSendWhenReady")}</small></div>
              <label>{t("admin.internalCampaignName")}<input value={form.title} onChange={(e) => update("title", e.target.value)} required maxLength={120} placeholder="e.g. December winter collection" /></label>
              <label>{t("admin.emailSubject")}<input value={form.subject} onChange={(e) => update("subject", e.target.value)} required maxLength={180} placeholder="New season essentials are here" /></label>
              <label>{t("admin.preheader")} <input value={form.preheader} onChange={(e) => update("preheader", e.target.value)} maxLength={200} placeholder="A short line shown beside the subject" /></label>
              <label>{t("admin.message")}<textarea value={form.message} onChange={(e) => update("message", e.target.value)} required rows={5} maxLength={5000} placeholder="Write the announcement, offer details or product story…" /></label>
              <div className="newsletter-translations">
                <strong>{t("admin.languageVersions")}</strong>
                <p>{t("admin.languageFallback")}</p>
                {[
                  ["ar", t("admin.arabic")],
                  ["en", t("admin.english")],
                  ["fr", t("admin.french")],
                ].map(([language, label]) => (
                  <details key={language}>
                    <summary>{label} {t("admin.languageVersions")}</summary>
                    <label>{t("admin.headline")}<input value={form.translations?.[language]?.title || ""} onChange={(e) => updateTranslation(language, "title", e.target.value)} maxLength={120} /></label>
                    <label>{t("admin.emailSubject")}<input value={form.translations?.[language]?.subject || ""} onChange={(e) => updateTranslation(language, "subject", e.target.value)} maxLength={180} /></label>
                    <label>{t("admin.preheader")}<input value={form.translations?.[language]?.preheader || ""} onChange={(e) => updateTranslation(language, "preheader", e.target.value)} maxLength={200} /></label>
                    <label>{t("admin.message")}<textarea value={form.translations?.[language]?.message || ""} onChange={(e) => updateTranslation(language, "message", e.target.value)} rows={4} maxLength={5000} /></label>
                    <label>{t("admin.offerLabel")}<input value={form.translations?.[language]?.offerLabel || ""} onChange={(e) => updateTranslation(language, "offerLabel", e.target.value)} maxLength={100} /></label>
                  </details>
                ))}
              </div>
              <label>{t("admin.audience")}
                <select value={form.audience} onChange={(e) => update("audience", e.target.value)}>
                  <option value="all">{t("admin.allActiveSubscribers")}</option>
                  <option value="offers">{t("admin.interestedOffers")}</option>
                  <option value="new-arrivals">{t("admin.interestedNewArrivals")}</option>
                  <option value="style-guides">{t("admin.interestedStyleGuides")}</option>
                </select>
              </label>
              <div className="newsletter-form-row">
                <label>{t("admin.offerLabel")}<input value={form.offerLabel} onChange={(e) => update("offerLabel", e.target.value)} maxLength={100} placeholder="Up to 30% off" /></label>
                <label>{t("admin.discountCode")}<input value={form.discountCode} onChange={(e) => update("discountCode", e.target.value)} maxLength={80} placeholder="SBOY30" /></label>
              </div>
              <div className="newsletter-product-picker">
                <div><strong>{t("admin.attachProducts")}</strong><span>{t("admin.publishedProductsOnly")}</span></div>
                {products.length ? <div className="newsletter-product-list">{products.map((product) => {
                  const image = product.thumbnail || product.images?.find((item) => item.isPrimary)?.url || product.images?.[0]?.url;
                  const checked = form.productIds.includes(product._id);
                  return <label key={product._id} className={checked ? "selected" : ""}>
                    <input type="checkbox" checked={checked} onChange={() => toggleProduct(product._id)} disabled={!checked && selectedCount >= 8} />
                    {image ? <img src={image} alt="" /> : <span className="newsletter-product-placeholder"><FiMail /></span>}
                    <span><b>{product.name}</b><small>{product.pricing?.regularPrice ?? "—"} {product.pricing?.currency || "MAD"}</small></span>
                  </label>;
                })}</div> : <p className="newsletter-muted">{t("admin.noProductsAvailable")}</p>}
              </div>
              <button className="newsletter-primary" type="submit" disabled={saving}>{saving ? t("admin.saving") : t("admin.saveCampaignDraft")}</button>
            </form>

            <div className="newsletter-side-column">
              <section className="newsletter-panel">
                <div className="newsletter-panel-title"><div><span>{t("admin.campaignHistory")}</span><h2>{t("admin.recentCampaigns")}</h2></div></div>
                {loading ? <p className="newsletter-muted">Loading…</p> : campaigns.length ? <div className="newsletter-campaign-list">{campaigns.map((campaign) => (
                  <article key={campaign._id}>
                    <div className="newsletter-campaign-info"><strong>{campaign.title}</strong><span>{campaign.subject}</span><small>{new Date(campaign.createdAt).toLocaleString()}</small></div>
                    <div className="newsletter-campaign-meta"><b className={`campaign-status ${campaign.status}`}>{campaign.status}</b><small>{campaign.stats?.sent || 0} sent · {campaign.stats?.failed || 0} failed</small></div>
                    {campaign.status !== "sent" && <button type="button" className="newsletter-send-button" onClick={() => sendCampaign(campaign)} disabled={Boolean(sendingId) || campaign.status === "sending"}>{sendingId === campaign._id ? t("admin.sending") : <><FiSend />{t("admin.send")}</>}</button>}
                  </article>
                ))}</div> : <p className="newsletter-muted">{t("admin.noCampaigns")}</p>}
              </section>

              <section className="newsletter-panel">
                <div className="newsletter-panel-title"><div><span>{t("admin.subscribers")}</span><h2>{t("admin.latestSignups")}</h2></div></div>
                {overview.subscribers.length ? <div className="newsletter-subscriber-list">{overview.subscribers.slice(0, 12).map((subscriber) => (
                  <div key={subscriber._id}><span className="newsletter-subscriber-avatar">{subscriber.email?.[0]?.toUpperCase()}</span><span><b>{subscriber.email}</b><small>{new Date(subscriber.createdAt).toLocaleDateString()}</small></span><i className={subscriber.status === "subscribed" ? "active" : ""}>{subscriber.status}</i></div>
                ))}</div> : <p className="newsletter-muted">{t("admin.noSubscribers")}</p>}
              </section>
            </div>
          </section>
        </main>
      </div>

      <style>{`
        .newsletter-admin-page{min-height:100vh;display:flex;background:#f6f7fb;color:#151827}
        .newsletter-admin-content{flex:1;min-width:0;margin-left:270px}
        .newsletter-admin-main{max-width:1500px;margin:auto;padding:30px 34px 55px}
        .newsletter-admin-heading{display:flex;align-items:center;justify-content:space-between;gap:20px;margin-bottom:22px}
        .newsletter-admin-heading span,.newsletter-panel-title span{font-size:9px;font-weight:800;letter-spacing:.14em;color:#6d28d9}
        .newsletter-admin-heading h1{margin:7px 0;font-size:27px;letter-spacing:-.04em}
        .newsletter-admin-heading p{margin:0;color:#777;font-size:13px}
        .newsletter-admin-heading button{display:flex;align-items:center;gap:8px;padding:10px 14px;border:1px solid #e2e4eb;border-radius:9px;background:#fff;cursor:pointer}
        .newsletter-notice{display:flex;gap:9px;align-items:center;padding:13px 15px;border-radius:10px;margin-bottom:18px;font-size:13px}
        .newsletter-notice.success{background:#eaf8ef;color:#166534}.newsletter-notice.error{background:#fff0f0;color:#b42318}
        .newsletter-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:15px;margin-bottom:18px}
        .newsletter-stats article{display:grid;grid-template-columns:40px 1fr;grid-template-rows:auto auto;column-gap:12px;padding:17px;background:#fff;border:1px solid #e9eaf0;border-radius:13px}
        .newsletter-stats svg{grid-row:1/3;width:38px;height:38px;padding:10px;border-radius:10px;background:#f1ebff;color:#6d28d9}
        .newsletter-stats span{font-size:11px;color:#777}.newsletter-stats strong{font-size:23px}
        .newsletter-admin-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(330px,.9fr);gap:18px;align-items:start}
        .newsletter-panel{min-width:0;padding:20px;background:#fff;border:1px solid #e9eaf0;border-radius:14px;box-shadow:0 5px 20px rgba(20,20,40,.025)}
        .newsletter-panel-title{display:flex;justify-content:space-between;gap:12px;align-items:center;margin-bottom:18px}
        .newsletter-panel-title h2{display:flex;align-items:center;gap:8px;margin:5px 0 0;font-size:18px}
        .newsletter-panel-title small{font-size:10px;color:#999}
        .newsletter-campaign-form>label,.newsletter-form-row label{display:flex;flex-direction:column;gap:7px;margin-bottom:13px;font-size:12px;font-weight:700;color:#3d4050}
        .newsletter-campaign-form input:not([type=checkbox]),.newsletter-campaign-form textarea,.newsletter-campaign-form select{width:100%;padding:11px 12px;border:1px solid #e3e5ec;border-radius:8px;outline:none;background:#fff;font:inherit;font-size:13px;color:#222}
        .newsletter-campaign-form input:focus,.newsletter-campaign-form textarea:focus,.newsletter-campaign-form select:focus{border-color:#8b5cf6;box-shadow:0 0 0 3px #8b5cf61a}
        .newsletter-campaign-form textarea{resize:vertical;line-height:1.65}
        .newsletter-form-row{display:grid;grid-template-columns:1fr 1fr;gap:12px}
        .newsletter-translations{display:grid;gap:9px;margin:18px 0;padding:14px;border:1px solid #e8e5ef;border-radius:10px;background:#fbfaff}
        .newsletter-translations>strong{font-size:12px}.newsletter-translations>p{margin:0;color:#777;font-size:11px;line-height:1.5}
        .newsletter-translations details{padding:10px;border:1px solid #e9e6f0;border-radius:8px;background:#fff}
        .newsletter-translations summary{cursor:pointer;font-size:12px;font-weight:700}
        .newsletter-translations details>label{display:flex;flex-direction:column;gap:6px;margin-top:10px;font-size:11px;font-weight:700}
        .newsletter-translations input,.newsletter-translations textarea{width:100%;padding:9px;border:1px solid #e3e5ec;border-radius:7px;font:inherit;font-size:12px}
        .newsletter-product-picker{margin:16px 0}
        .newsletter-product-picker>div:first-child{display:flex;justify-content:space-between;gap:10px;align-items:center;margin-bottom:10px}
        .newsletter-product-picker>div:first-child strong{font-size:13px}.newsletter-product-picker>div:first-child span{font-size:10px;color:#888}
        .newsletter-product-list{display:grid;grid-template-columns:1fr 1fr;gap:8px;max-height:270px;overflow:auto}
        .newsletter-product-list label{display:flex;align-items:center;gap:8px;min-width:0;padding:8px;border:1px solid #ececf1;border-radius:9px;cursor:pointer}
        .newsletter-product-list label.selected{border-color:#8b5cf6;background:#faf7ff}
        .newsletter-product-list input{accent-color:#6d28d9;flex:0 0 auto}
        .newsletter-product-list img,.newsletter-product-placeholder{width:42px;height:48px;object-fit:cover;border-radius:6px;background:#f2f2f5;flex:0 0 auto}
        .newsletter-product-placeholder{display:grid;place-items:center;color:#aaa}
        .newsletter-product-list label>span:last-child{display:flex;flex-direction:column;gap:3px;min-width:0}
        .newsletter-product-list b{font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.newsletter-product-list small{font-size:10px;color:#777}
        .newsletter-primary{width:100%;padding:13px;border:0;border-radius:9px;background:#5b21d6;color:#fff;font-weight:800;cursor:pointer}
        .newsletter-primary:disabled{opacity:.6;cursor:wait}
        .newsletter-side-column{display:grid;gap:18px}
        .newsletter-campaign-list{display:grid;gap:0}
        .newsletter-campaign-list article{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:9px;padding:13px 0;border-bottom:1px solid #f0f0f3}
        .newsletter-campaign-info{display:grid;gap:4px;min-width:0}.newsletter-campaign-info strong{font-size:13px}.newsletter-campaign-info span{font-size:11px;color:#666;overflow-wrap:anywhere}.newsletter-campaign-info small,.newsletter-campaign-meta small{font-size:10px;color:#999}
        .newsletter-campaign-meta{display:grid;justify-items:end;gap:5px}
        .campaign-status{font-size:9px;padding:5px 8px;border-radius:20px;background:#f0f0f0;color:#555}.campaign-status.sent{background:#e8f7ee;color:#176b3a}.campaign-status.partial{background:#fff3dc;color:#8c5b00}.campaign-status.failed{background:#ffeded;color:#a52222}
        .newsletter-send-button{grid-column:1/-1;justify-self:end;display:flex;align-items:center;gap:7px;padding:8px 12px;border:0;border-radius:7px;background:#21163e;color:#fff;font-size:11px;cursor:pointer}
        .newsletter-send-button:disabled{opacity:.55;cursor:wait}
        .newsletter-subscriber-list{display:grid;gap:12px}
        .newsletter-subscriber-list>div{display:flex;align-items:center;gap:9px;min-width:0}
        .newsletter-subscriber-avatar{width:30px;height:30px;display:grid;place-items:center;border-radius:50%;background:#efe9ff;color:#5b21d6;font-weight:800;font-size:11px;flex:0 0 auto}
        .newsletter-subscriber-list>div>span:nth-child(2){display:grid;gap:3px;min-width:0;flex:1}.newsletter-subscriber-list b{font-size:11px;overflow:hidden;text-overflow:ellipsis}.newsletter-subscriber-list small{font-size:9px;color:#999}
        .newsletter-subscriber-list i{font-style:normal;font-size:9px;color:#999}.newsletter-subscriber-list i.active{color:#17834a}
        .newsletter-muted{font-size:12px;color:#999;line-height:1.6}
        @media(max-width:1100px){.newsletter-admin-grid{grid-template-columns:1fr}.newsletter-side-column{grid-template-columns:1fr 1fr}}
        @media(max-width:850px){.newsletter-admin-content{margin-left:0}.newsletter-admin-main{padding:22px 18px 40px}.newsletter-side-column{grid-template-columns:1fr}}
        @media(max-width:560px){.newsletter-admin-heading{align-items:flex-start;flex-direction:column}.newsletter-admin-heading h1{font-size:22px}.newsletter-stats{gap:8px}.newsletter-stats article{padding:12px;grid-template-columns:32px 1fr;column-gap:8px}.newsletter-stats svg{width:32px;height:32px;padding:8px}.newsletter-stats span{font-size:9px}.newsletter-stats strong{font-size:18px}.newsletter-panel{padding:15px}.newsletter-form-row,.newsletter-product-list{grid-template-columns:1fr}.newsletter-product-picker>div:first-child{align-items:flex-start;flex-direction:column}}
      `}</style>
    </div>
  );
}
