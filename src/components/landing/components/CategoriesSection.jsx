import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiArrowUpRight,
  FiGrid,
  FiPackage,
  FiShoppingBag,
  FiTag,
} from "react-icons/fi";
import { useProducts } from "../../../context/ProductContext";

const getCategoryImage = (product) =>
  product?.images?.find((image) => image?.isPrimary && image?.url)?.url ||
  product?.images?.find((image) => image?.url)?.url ||
  product?.thumbnail ||
  "";

const getCategoryIcon = (name = "") => {
  const value = name.toLowerCase();
  if (/cloth|shirt|jacket|hood|jean|ملابس|قميص|سترة/.test(value)) return FiShoppingBag;
  if (/access|bag|watch|wallet|حقيبة|إكسسوار|اكسسوار|ساعة/.test(value)) return FiTag;
  return FiGrid;
};

export default function CategoriesSection() {
  const { products = [], loading, error } = useProducts();

  const categories = useMemo(() => {
    const categoryMap = new Map();

    products.forEach((product) => {
      const status = product?.status || {};
      if (
        product?.isDeleted === true ||
        status.active === false ||
        status.published === false ||
        status.archived === true
      ) return;

      const category = product?.category;
      const slug = String(category?.slug || "").trim();
      if (!slug) return;

      if (!categoryMap.has(slug)) {
        categoryMap.set(slug, {
          id: category?.id || slug,
          slug,
          name: category?.name || "Collection",
          image: "",
          productCount: 0,
        });
      }

      const item = categoryMap.get(slug);
      item.productCount += 1;
      if (!item.image) item.image = getCategoryImage(product);
    });

    return [...categoryMap.values()]
      .sort((a, b) => b.productCount - a.productCount || a.name.localeCompare(b.name))
      .slice(0, 4);
  }, [products]);

  return (
    <section className="categories-section sboy-section sboy-home-categories" aria-labelledby="sboy-category-title">
      <div className="sboy-category-heading-row">
        <div className="sboy-section-heading sboy-category-heading">
          <span aria-hidden="true" />
          <div>
            <h2 id="sboy-category-title">Shop by Category</h2>
            <p>Find the pieces that fit your style</p>
          </div>
          <span aria-hidden="true" />
        </div>
        <Link to="/categories" className="sboy-category-view-all">View all <FiArrowRight /></Link>
      </div>

      {loading ? (
        <div className="sboy-category-state" role="status">Discovering our collections…</div>
      ) : error ? (
        <div className="sboy-category-state" role="alert">{error}</div>
      ) : categories.length ? (
        <div className="sboy-home-categories-grid">
          {categories.map((category, index) => {
            const CategoryIcon = getCategoryIcon(category.name);
            return (
              <Link
                key={category.slug}
                to={`/products?category=${encodeURIComponent(category.slug)}`}
                className="sboy-home-category-card"
                aria-label={`Explore ${category.name}, ${category.productCount} products`}
              >
                <div className="sboy-home-category-media">
                  {category.image ? (
                    <img
                      src={category.image}
                      alt=""
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                        event.currentTarget.nextElementSibling?.classList.add("is-visible");
                      }}
                    />
                  ) : null}
                  <div className={`sboy-home-category-fallback${category.image ? "" : " is-visible"}`}><FiPackage /></div>
                  <div className="sboy-home-category-overlay" />
                </div>

                <span className="sboy-home-category-index">0{index + 1}</span>
                <span className="sboy-home-category-icon"><CategoryIcon /></span>

                <div className="sboy-home-category-content">
                  <div>
                    <h3>{category.name}</h3>
                    <p>{category.productCount} {category.productCount === 1 ? "product" : "products"}</p>
                  </div>
                  <span className="sboy-home-category-action" aria-hidden="true">
                    <FiArrowUpRight />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="sboy-category-empty">
          <FiPackage />
          <div>
            <strong>Collections are coming soon</strong>
            <p>New products will appear here as soon as they are published.</p>
          </div>
          <Link to="/products">Browse the store <FiArrowRight /></Link>
        </div>
      )}
    </section>
  );
}
