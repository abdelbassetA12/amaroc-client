import { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiCheckCircle,
  FiClock,
  FiPackage,
  FiSearch,
  FiTruck,
  FiXCircle,
  FiMapPin,
  FiPhone,
} from "react-icons/fi";
import { toast } from "react-hot-toast";
import { useI18n } from "../../i18n/I18nProvider";
import "./TrackOrder.css";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

const STATUS_KEYS = { pending: "pending", confirmed: "confirmed", processing: "processing", shipped: "shipped", out_for_delivery: "outForDelivery", delivered: "delivered", cancelled: "cancelled", returned: "returned" };

const STATUS_ICONS = {
  pending: FiClock,
  confirmed: FiCheckCircle,
  processing: FiPackage,
  shipped: FiTruck,
  out_for_delivery: FiTruck,
  delivered: FiCheckCircle,
  cancelled: FiXCircle,
  returned: FiXCircle,
};

const STATUS_ORDER = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "out_for_delivery",
  "delivered",
];

function formatMoney(value, currency = "MAD") {
  return `${Number(value || 0).toFixed(2)} ${currency}`;
}

function formatDate(value, language) {
  if (!value) return "—";

  return new Intl.DateTimeFormat(language === "ar" ? "ar-MA" : language === "fr" ? "fr-FR" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function getStatusLabel(status, t) {
  return STATUS_KEYS[status] ? t(`storePages.${STATUS_KEYS[status]}`) : status || t("storePages.unknown");
}

function getStatusIcon(status) {
  return STATUS_ICONS[status] || FiPackage;
}

function isStatusCompleted(currentStatus, status) {
  if (currentStatus === "cancelled" || currentStatus === "returned") {
    return false;
  }

  return STATUS_ORDER.indexOf(currentStatus) >= STATUS_ORDER.indexOf(status);
}

export default function TrackOrder() {
  const { t, language, isRTL } = useI18n();
  const [formData, setFormData] = useState({
    orderNumber: "",
    phone: "",
  });
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const orderNumber = formData.orderNumber.trim().toUpperCase();
    const phone = formData.phone.trim();

    if (!orderNumber || !phone) {
      setError(t("storePages.enterOrderPhone"));
      return;
    }

    setLoading(true);
    setError("");
    setOrder(null);

    try {
      const response = await axios.post(
        `http://localhost:5000/api/orders/track`,
        { orderNumber, phone },
        { timeout: 20000 }
      );

      const payload = response.data?.data ?? response.data;
      const trackedOrder = payload?.order ?? payload;

      if (!response.data?.success || !trackedOrder?.orderNumber) {
        throw new Error("TRACKING_RESPONSE_INVALID");
      }

      setOrder(trackedOrder);
    } catch (requestError) {
      const message =
        requestError.response?.data?.message ||
        t("storePages.trackingNotFound");

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const currentStatus = order?.status || "pending";
  const isClosed = currentStatus === "cancelled" || currentStatus === "returned";
  const history = Array.isArray(order?.statusHistory)
    ? [...order.statusHistory].sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
      )
    : [];

  return (
    <main className="track-order-page" dir={isRTL ? "rtl" : "ltr"}>
      <div className="track-order-container">
        <header className="track-order-header">
          <Link to="/" className="track-back-link">
            <FiArrowRight />
            {t("storePages.trackBack")}
          </Link>

          <span className="track-eyebrow">SBOY</span>
          <h1>{t("storePages.trackTitle")}</h1>
          <p>
            {t("storePages.trackDescription")}
          </p>
        </header>

        <section className="track-search-card">
          <form onSubmit={handleSubmit} className="track-search-form">
            <div className="track-field">
              <label htmlFor="orderNumber">{t("storePages.orderNumber")}</label>
              <input
                id="orderNumber"
                name="orderNumber"
                type="text"
                value={formData.orderNumber}
                onChange={handleChange}
                placeholder={t("storePages.orderNumberExample")}
                autoComplete="off"
              />
            </div>

            <div className="track-field">
              <label htmlFor="phone">{t("storePages.phone")}</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="06XXXXXXXX"
                autoComplete="tel"
                dir="ltr"
              />
            </div>

            {error && <p className="track-error">{error}</p>}

            <button type="submit" className="track-submit" disabled={loading}>
              <FiSearch />
              {loading ? t("storePages.searching") : t("storePages.trackOrder")}
            </button>
          </form>
        </section>

        {order && (
          <section className="track-result" aria-live="polite">
            <div className="track-result-heading">
              <div>
                <span className="track-result-label">{t("storePages.orderNumber")}</span>
                <h2>{order.orderNumber}</h2>
              </div>
              <span className={`track-status-badge status-${currentStatus}`}>
                {getStatusLabel(currentStatus, t)}
              </span>
            </div>

            <div className="track-summary-grid">
              <div className="track-summary-item">
                <FiClock />
                <span>{t("storePages.orderDate")}</span>
                <strong>{formatDate(order.createdAt, language)}</strong>
              </div>

              <div className="track-summary-item">
                <FiPackage />
                <span>{t("storePages.itemsCount")}</span>
                <strong>{order.itemsCount || order.items?.length || 0}</strong>
              </div>

              <div className="track-summary-item">
                <FiTruck />
                <span>{t("storePages.shippingMethod")}</span>
                <strong>{order.shipping?.name || "—"}</strong>
              </div>

              <div className="track-summary-item">
                <FiMapPin />
                <span>{t("storePages.totalCost")}</span>
                <strong>
                  {formatMoney(order.pricing?.total, order.pricing?.currency)}
                </strong>
              </div>
            </div>

            <div className="track-section">
              <div className="track-section-title">
                <FiTruck />
                <h3>{t("storePages.orderStages")}</h3>
              </div>

              {isClosed ? (
                <div className={`track-closed-message closed-${currentStatus}`}>
                  {getStatusLabel(currentStatus, t)}
                </div>
              ) : (
                <div className="track-timeline">
                  {STATUS_ORDER.map((status) => {
                    const Icon = getStatusIcon(status);
                    const completed = isStatusCompleted(currentStatus, status);
                    const active = currentStatus === status;

                    return (
                      <div
                        key={status}
                        className={`track-step ${completed ? "completed" : ""} ${
                          active ? "active" : ""
                        }`}
                      >
                        <div className="track-step-icon">
                          <Icon />
                        </div>
                        <div className="track-step-content">
                          <strong>{getStatusLabel(status, t)}</strong>
                          {active && <span>{t("storePages.currentStatus")}</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="track-section">
              <div className="track-section-title">
                <FiClock />
                <h3>{t("storePages.updateHistory")}</h3>
              </div>

              {history.length === 0 ? (
                <p className="track-empty-history">{t("storePages.noUpdates")}</p>
              ) : (
                <div className="track-history">
                  {history.map((entry, index) => (
                    <div className="track-history-item" key={`${entry.status}-${entry.createdAt}-${index}`}>
                      <span className="track-history-dot" />
                      <div>
                        <strong>{getStatusLabel(entry.status, t)}</strong>
                        <p>{entry.note || t("storePages.orderUpdated")}</p>
                        <time>{formatDate(entry.createdAt, language)}</time>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="track-section">
              <div className="track-section-title">
                <FiPackage />
                <h3>{t("storePages.orderProducts")}</h3>
              </div>

              <div className="track-items">
                {(order.items || []).map((item, index) => (
                  <div className="track-item" key={`${item.productId}-${index}`}>
                    <div className="track-item-info">
                      <strong>{item.name}</strong>
                      <span>{t("storePages.quantity")}: {item.quantity}</span>
                      {item.color && <span>{t("storePages.color")}: {item.color}</span>}
                      {item.size && <span>{t("storePages.size")}: {item.size}</span>}
                      {item.volume && (
                        <span>
                          {t("storePages.volume")}: {item.volume} {item.volumeUnit || ""}
                        </span>
                      )}
                    </div>
                    <strong>
                      {formatMoney(item.lineTotal, order.pricing?.currency)}
                    </strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="track-section track-total-section">
              <div>
                <span>{t("storePages.subtotal")}</span>
                <strong>
                  {formatMoney(order.pricing?.subtotal, order.pricing?.currency)}
                </strong>
              </div>
              <div>
                <span>{t("storePages.shipping")}</span>
                <strong>
                  {formatMoney(order.pricing?.shipping, order.pricing?.currency)}
                </strong>
              </div>
              <div className="track-total-row">
                <span>{t("storePages.total")}</span>
                <strong>
                  {formatMoney(order.pricing?.total, order.pricing?.currency)}
                </strong>
              </div>
            </div>

            <div className="track-contact-note">
              <FiPhone />
              <span>{t("storePages.needHelp")}</span>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
