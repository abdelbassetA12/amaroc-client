import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { FiArrowLeft, FiExternalLink, FiPackage, FiShield } from "react-icons/fi";
import { API_BASE } from "../../config/api";
import { useI18n } from "../../i18n/I18nProvider";

const imageOf = (product) =>
  product?.thumbnail ||
  product?.images?.find((image) => image?.isPrimary)?.url ||
  product?.images?.[0]?.url ||
  "";

const priceOf = (product) => {
  const regular = Number(product?.pricing?.regularPrice || 0);
  const sale = Number(product?.pricing?.salePrice);
  return Number.isFinite(sale) && sale > 0 && sale < regular ? sale : regular;
};

const money = (amount, currency = "MAD") =>
  `${new Intl.NumberFormat("fr-MA", { maximumFractionDigits: 2 }).format(amount)} ${currency}`;

export default function AdminProductPreview() {
  const { t, isRTL, language } = useI18n();
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState("");

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const response = await axios.get(
          `${API_BASE}/api/products/admin/${encodeURIComponent(id)}/preview`,
          { withCredentials: true, timeout: 15000 }
        );
        if (!alive) return;
        const item = response.data?.product;
        setProduct(item || null);
        setActiveImage(imageOf(item));
      } catch (requestError) {
        if (!alive) return;
        setError(requestError.response?.data?.message || t("admin.previewFailed"));
      } finally {
        if (alive) setLoading(false);
      }
    };
    load();
    return () => { alive = false; };
  }, [id]);

  const images = useMemo(() => {
    if (!Array.isArray(product?.images)) return [];
    return product.images.filter((image) => image?.url);
  }, [product]);

  if (loading) return <main className="sboy-preview-state" dir={isRTL ? "rtl" : "ltr"}>{t("admin.previewLoading")}</main>;
  if (error || !product) return (
    <main className="sboy-preview-state" dir={isRTL ? "rtl" : "ltr"}>
      <h2>{t("admin.previewFailed")}</h2>
      <p>{error || t("admin.productMissing")}</p>
      <Link to="/admin/products">{t("admin.backToProducts")}</Link>
    </main>
  );

  const currency = product?.pricing?.currency || "MAD";
  const price = priceOf(product);
  const regular = Number(product?.pricing?.regularPrice || 0);
  const isPublished = Boolean(product?.status?.active && product?.status?.published && !product?.status?.archived);

  return (
    <main className="sboy-product-preview" dir={isRTL ? "rtl" : "ltr"}>
      <div className="sboy-preview-top">
        <div><FiShield /><span>{t("admin.adminProductPreview")}</span><b>{isPublished ? t("admin.publishedProduct") : t("admin.privateDraftPreview")}</b></div>
        <Link to="/admin/products"><FiArrowLeft /> {t("admin.backToProducts")}</Link>
      </div>
      <section className="sboy-preview-layout">
        <div className="sboy-preview-gallery">
          <div className="sboy-preview-main-image">
            {activeImage ? <img src={activeImage} alt={product?.translations?.name?.[language] || product.name} /> : <div className="sboy-preview-no-image"><FiPackage /> {t("admin.noProductImage")}</div>}
          </div>
          {images.length > 1 && <div className="sboy-preview-thumbs">{images.map((image, index) => (
            <button type="button" key={`${image.url}-${index}`} className={activeImage === image.url ? "active" : ""} onClick={() => setActiveImage(image.url)}>
              <img src={image.url} alt={image.alt || `${product?.translations?.name?.[language] || product.name} ${index + 1}`} />
            </button>
          ))}</div>}
        </div>
        <div className="sboy-preview-info">
          <span className="sboy-preview-category">{product?.translations?.categoryName?.[language] || product?.category?.translations?.categoryName?.[language] || product?.category?.name || product?.category?.slug || "SBOY COLLECTION"}</span>
          <h1>{product?.translations?.name?.[language] || product.name}</h1>
          <div className="sboy-preview-sku">SKU: {product.sku || "—"}</div>
          <div className="sboy-preview-price">
            <strong>{money(price, currency)}</strong>
            {regular > price && <del>{money(regular, currency)}</del>}
          </div>
          <p className="sboy-preview-description">{product?.translations?.shortDescription?.[language] || product?.translations?.description?.[language] || product.shortDescription || product.description || t("admin.noDescription")}</p>
          <div className="sboy-preview-status">
            <span className={isPublished ? "published" : "draft"}>{isPublished ? t("admin.visibleStorefront") : t("admin.notVisibleCustomers")}</span>
            <span>{Number(product?.inventory?.quantity || 0)} {t("admin.inStockCount")}</span>
          </div>
          {Array.isArray(product.features) && product.features.length > 0 && (
            <div className="sboy-preview-features"><h3>{t("admin.productFeatures")}</h3><ul>{product.features.map((feature, index) => <li key={`${feature}-${index}`}>{feature}</li>)}</ul></div>
          )}
          {Array.isArray(product.variants) && product.variants.length > 0 && (
            <div className="sboy-preview-variants"><h3>{t("admin.availableOptions")}</h3><div>{product.variants.map((variant, index) => (
              <span key={variant.id || index}>{[variant.color, variant.size, variant.volume ? `${variant.volume}${variant.volumeUnit || "ml"}` : ""].filter(Boolean).join(" / ") || `Option ${index + 1}`}</span>
            ))}</div></div>
          )}
          <div className="sboy-preview-actions">
            {isPublished && product.slug && <a href={`/products/${encodeURIComponent(product.slug)}`} target="_blank" rel="noreferrer">{t("admin.openPublicPage")} <FiExternalLink /></a>}
            <Link to={`/admin/products/add?edit=${encodeURIComponent(product._id)}`}>{t("admin.editProduct")}</Link>
          </div>
        </div>
      </section>
      <style>{`
        .sboy-product-preview{max-width:1240px;margin:28px auto 70px;padding:0 24px;color:#171923}
        .sboy-preview-top{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:15px 18px;border:1px solid #e7e3f0;border-radius:14px;background:#faf9ff;margin-bottom:24px}
        .sboy-preview-top>div,.sboy-preview-top a{display:flex;align-items:center;gap:9px}
        .sboy-preview-top>div{color:#5b21d6;font-size:11px;font-weight:800;letter-spacing:.08em}
        .sboy-preview-top b{letter-spacing:0;font-weight:600;color:#555;background:#eee9ff;padding:7px 10px;border-radius:20px}
        .sboy-preview-top a{color:#555;text-decoration:none;font-size:13px}
        .sboy-preview-layout{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(320px,.95fr);gap:48px;align-items:start}
        .sboy-preview-main-image{height:590px;border-radius:18px;background:#f5f5f5;overflow:hidden;display:flex;align-items:center;justify-content:center}
        .sboy-preview-main-image img{width:100%;height:100%;object-fit:contain}
        .sboy-preview-no-image{display:grid;place-items:center;gap:10px;color:#999}
        .sboy-preview-thumbs{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap}
        .sboy-preview-thumbs button{width:76px;height:82px;padding:3px;border:1px solid #e5e5e5;border-radius:9px;background:#fff;cursor:pointer}
        .sboy-preview-thumbs button.active{border:2px solid #6d28d9}
        .sboy-preview-thumbs img{width:100%;height:100%;object-fit:cover;border-radius:6px}
        .sboy-preview-category{font-size:12px;letter-spacing:.12em;color:#6d28d9;font-weight:800;text-transform:uppercase}
        .sboy-preview-info h1{font-size:clamp(30px,4vw,44px);line-height:1.12;margin:14px 0 8px}
        .sboy-preview-sku{font-size:12px;color:#888}
        .sboy-preview-price{display:flex;gap:14px;align-items:center;margin:24px 0}
        .sboy-preview-price strong{font-size:26px}.sboy-preview-price del{color:#999}
        .sboy-preview-description{font-size:15px;line-height:1.8;color:#626262}
        .sboy-preview-status{display:flex;gap:10px;flex-wrap:wrap;margin:24px 0;padding:14px 0;border-block:1px solid #eee;font-size:12px;color:#666}
        .sboy-preview-status span{padding:7px 10px;background:#f5f5f5;border-radius:20px}
        .sboy-preview-status .published{background:#e9f8ef;color:#16703a}.sboy-preview-status .draft{background:#fff4df;color:#966000}
        .sboy-preview-features ul{padding-left:20px;color:#555;line-height:1.9}
        .sboy-preview-variants>div{display:flex;gap:8px;flex-wrap:wrap}
        .sboy-preview-variants span{padding:8px 12px;border:1px solid #ddd;border-radius:8px;font-size:12px}
        .sboy-preview-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:28px}
        .sboy-preview-actions a{display:inline-flex;align-items:center;gap:8px;padding:13px 18px;border-radius:9px;background:#5b21d6;color:#fff;text-decoration:none;font-size:13px;font-weight:700}
        .sboy-preview-actions a+ a{background:#191624}
        .sboy-preview-state{min-height:50vh;display:grid;align-content:center;justify-items:center;gap:12px;padding:30px;text-align:center}
        .sboy-preview-state a{color:#5b21d6}
        @media(max-width:760px){.sboy-preview-layout{grid-template-columns:1fr;gap:28px}.sboy-preview-main-image{height:min(105vw,500px)}.sboy-preview-top{align-items:flex-start;flex-direction:column}.sboy-preview-top>div{flex-wrap:wrap}}
      `}</style>
    </main>
  );
}
