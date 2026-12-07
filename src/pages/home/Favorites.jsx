import { useI18n } from "../../i18n/I18nProvider";
import { Link } from "react-router-dom";
import { useProducts } from "../../context/ProductContext";
import { useWishlist } from "../../context/WishlistContext";
import ProductCard from "../../components/landing/components/ProductCard";

export default function Favorites() {
  const { products = [], loading, error } = useProducts();
  const { t, isRTL } = useI18n();
  const { ids } = useWishlist();
  if (loading) return <main className="sboy-page-state">{t("favorites.loading")}</main>;
  if (error) return <main className="sboy-page-state" role="alert">{error}</main>;
  const favorites = products.filter(product => ids.includes(product?._id));
  return <main className="sboy-listing-page" dir={isRTL ? "rtl" : "ltr"}>
    <header className="sboy-listing-heading"><p className="sboy-eyebrow">{t("favorites.eyebrow")}</p><h1>{t("favorites.title")}</h1><p>{t("favorites.description")}</p></header>
    {favorites.length ? <div className="sboy-product-grid">{favorites.map(product => <ProductCard key={product._id} product={product} />)}</div> :
      <div className="sboy-empty-state"><h2>{t("favorites.emptyTitle")}</h2><p>{t("favorites.emptyText")}</p><Link to="/products">{t("favorites.explore")}</Link></div>}
  </main>;
}
