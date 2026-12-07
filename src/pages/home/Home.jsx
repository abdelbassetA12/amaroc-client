import { Link } from "react-router-dom";
import { useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import axios from "axios";
import { API_ROOT } from "../../config/api";
import HeroSection from "../../components/landing/components/HeroSection";
import CategoriesSection from "../../components/landing/components/CategoriesSection";
import BestSelling from "../../components/landing/components/BestSelling";
import StoreFeatures from "../../components/landing/components/StoreFeatures";
import PromoBanner from "../../components/landing/components/PromoBanner";

function BrandStory() {
  const { t } = useI18n();
  return <section className="sboy-about">
    <div className="sboy-about-media">
      <img src="https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=900&q=85" alt="Modern menswear collection" loading="lazy" />
      <img src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=85" alt="SBOY fashion selection" loading="lazy" />
    </div>
    <div className="sboy-about-copy">
      <span className="sboy-eyebrow">{t("home.aboutEyebrow")}</span>
      <h2>{t("home.moreThan")} <em>{t("home.justFashion")}</em></h2>
      <p>{t("home.aboutText")}</p>
      <Link to="/about" className="sboy-primary">{t("home.learnMore")}</Link>
    </div>
    <ul className="sboy-about-points"><li>{t("home.premiumQuality")}</li><li>{t("home.modernStyles")}</li><li>{t("home.affordablePrices")}</li><li>{t("home.worldwideShipping")}</li></ul>
  </section>;
}


function Newsletter() {
  const { t, language } = useI18n();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState({ type: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (event) => {
    event.preventDefault();
    if (!API_ROOT) {
      setStatus({ type: "error", message: t("home.serviceUnavailable") });
      return;
    }
    setSubmitting(true);
    setStatus({ type: "", message: "" });
    try {
      const response = await axios.post(`${API_ROOT}/newsletter/subscribe`, {
        email,
        topics: ["offers", "new-arrivals"],
        source: "homepage",
        language,
      }, { timeout: 15000 });
      setStatus({ type: "success", message: response.data?.message || t("home.subscribeSuccess") });
      setEmail("");
    } catch (error) {
      setStatus({
        type: "error",
        message: error.response?.data?.message || t("home.subscribeError"),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="sboy-newsletter">
      <div>
        <h2>{t("home.newsletterTitle")}</h2>
        <p>{t("home.newsletterText")}</p>
      </div>
      <form onSubmit={handleSubscribe}>
        <input
          type="email"
          name="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={t("home.emailPlaceholder")}
          required
          maxLength={254}
          aria-label={t("account.email")}
          autoComplete="email"
        />
        <button type="submit" disabled={submitting}>
          {submitting ? t("home.subscribing") : t("home.subscribe")}
        </button>
      </form>
      {status.message && (
        <p role="status" className={`sboy-newsletter-message ${status.type}`}>
          {status.message}
        </p>
      )}
      <style>{`
        .sboy-newsletter-message{flex:0 0 100%;margin:8px 0 0;font-size:13px}
        .sboy-newsletter-message.success{color:#166534}
        .sboy-newsletter-message.error{color:#b91c1c}
        .sboy-newsletter form button:disabled{opacity:.65;cursor:wait}
      `}</style>
    </section>
  );
}

export default function Home() {
  const { isRTL } = useI18n();
  return <div className="home-page" dir={isRTL ? "rtl" : "ltr"}>
    <HeroSection />
    <CategoriesSection />
    <BestSelling />
    <PromoBanner />
    <StoreFeatures />
    <BrandStory />
    <Newsletter />
  </div>;
}
