import { useI18n } from "../../i18n/I18nProvider";
import { Link } from "react-router-dom";
import {
FiArrowLeft,
FiClock,
FiMapPin,
FiPackage,
FiTruck,
} from "react-icons/fi";

export default function Shipping() {
const { t, isRTL } = useI18n();
const shippingMethods = [
{ icon: FiTruck, title: t("shipping.standard"), time: t("shipping.standardTime"), price: "25 MAD", text: t("shipping.standardText") },
{ icon: FiClock, title: t("shipping.express"), time: t("shipping.expressTime"), price: "45 MAD", text: t("shipping.expressText") },
];

return ( <main className="policy-page" dir={isRTL ? "rtl" : "ltr"}> <section className="policy-hero"> <div className="policy-container"> <span>{t("shipping.breadcrumb")}</span> <h1>{t("shipping.title")}</h1> <p>
{t("shipping.intro")} </p> </div> </section>
 
  <section className="policy-content">
    <div className="policy-container">
      <div className="shipping-methods">
        {shippingMethods.map((method) => {
          const Icon = method.icon;

          return (
            <article className="shipping-card" key={method.title}>
              <div className="shipping-icon">
                <Icon />
              </div>

              <div className="shipping-card-content">
                <h2>{method.title}</h2>
                <p>{method.text}</p>

                <div className="shipping-meta">
                  <strong>{method.time}</strong>
                  <strong>{method.price}</strong>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <article className="policy-section">
        <div className="policy-title">
          <FiPackage />
          <h2>{t("shipping.preparation")}</h2>
        </div>

        <p>
          {t("shipping.preparationText")}
        </p>
      </article>

      <article className="policy-section">
        <div className="policy-title">
          <FiMapPin />
          <h2>{t("shipping.areas")}</h2>
        </div>

        <p>
          {t("shipping.areasText")}
        </p>
      </article>

      <article className="policy-section">
        <h2>{t("shipping.free")}</h2>

        <p>
          {t("shipping.freeText")}
        </p>
      </article>

      <article className="policy-section">
        <h2>{t("shipping.delays")}</h2>

        <p>
          {t("shipping.delaysText")}
        </p>
      </article>

      <div className="policy-bottom">
        <p>{t("shipping.cta")}</p>

        <Link to="/products">
          {t("shipping.discover")}
          <FiArrowLeft />
        </Link>
      </div>
    </div>
  </section>

  <style>{`
    .policy-page {
      direction: inherit;
      background: #ffffff;
      color: #171717;
      font-family: inherit;
    }

    .policy-container {
      width: min(1000px, calc(100% - 40px));
      margin: 0 auto;
    }

    .policy-hero {
      padding: 80px 0;
      background: #f7f3ed;
      border-bottom: 1px solid #e7dfd5;
    }

    .policy-hero span {
      color: #8a6f52;
      font-size: 13px;
      font-weight: 800;
      letter-spacing: 1px;
    }

    .policy-hero h1 {
      margin: 18px 0 15px;
      font-size: clamp(40px, 6vw, 65px);
      line-height: 1.1;
      font-weight: 900;
    }

    .policy-hero p {
      max-width: 700px;
      margin: 0;
      color: #6e6e6e;
      font-size: 18px;
      line-height: 1.9;
    }

    .policy-content {
      padding: 70px 0 100px;
    }

    .shipping-methods {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px;
      margin-bottom: 55px;
    }

    .shipping-card {
      display: flex;
      gap: 22px;
      padding: 28px;
      border: 1px solid #e6e0d8;
      border-radius: 22px;
      background: #ffffff;
    }

    .shipping-icon {
      width: 52px;
      height: 52px;
      flex: 0 0 52px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 15px;
      background: #f7f3ed;
      color: #8a6f52;
    }

    .shipping-icon svg {
      width: 22px;
      height: 22px;
    }

    .shipping-card h2 {
      margin: 0 0 8px;
      font-size: 20px;
    }

    .shipping-card p,
    .policy-section p {
      color: #6b6b6b;
      line-height: 2;
      margin: 0;
    }

    .shipping-meta {
      display: flex;
      justify-content: space-between;
      gap: 20px;
      margin-top: 20px;
      padding-top: 17px;
      border-top: 1px solid #eeeae5;
    }

    .shipping-meta strong:last-child {
      color: #8a6f52;
    }

    .policy-section {
      padding: 32px 0;
      border-top: 1px solid #ece9e5;
    }

    .policy-section h2 {
      margin: 0 0 14px;
      font-size: 23px;
    }

    .policy-title {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .policy-title svg {
      color: #8a6f52;
    }

    .policy-bottom {
      margin-top: 35px;
      padding: 30px;
      border-radius: 20px;
      background: #171717;
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
    }

    .policy-bottom p {
      margin: 0;
    }

    .policy-bottom a {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 13px 20px;
      border-radius: 12px;
      background: #ffffff;
      color: #171717;
      text-decoration: none;
      font-weight: 800;
      white-space: nowrap;
    }

    @media (max-width: 700px) {
      .policy-container {
        width: min(100% - 28px, 1000px);
      }

      .policy-hero {
        padding: 55px 0;
      }

      .policy-content {
        padding: 50px 0 70px;
      }

      .shipping-methods {
        grid-template-columns: 1fr;
      }

      .shipping-card {
        padding: 23px;
      }

      .policy-bottom {
        align-items: stretch;
        flex-direction: column;
      }

      .policy-bottom a {
        justify-content: center;
      }
    }
  `}</style>
</main>
 

);
}
