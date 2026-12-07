import { useI18n } from "../../i18n/I18nProvider";
import { Link } from "react-router-dom";
import {
FiArrowLeft,
FiCheck,
FiLock,
FiShield,
FiUser,
} from "react-icons/fi";

export default function Privacy() {
const { t, isRTL } = useI18n();
return ( <main className="privacy-page" dir={isRTL ? "rtl" : "ltr"}> <section className="privacy-hero"> <div className="privacy-container"> <span>{t("privacy.breadcrumb")}</span>

 
      <h1>{t("privacy.title")}</h1>

      <p>
        {t("privacy.introText")}
      </p>
    </div>
  </section>

  <section className="privacy-main">
    <div className="privacy-container">
      <div className="privacy-intro">
        <div className="privacy-intro-icon">
          <FiLock />
        </div>

        <div>
          <h2>{t("privacy.intro")}</h2>

          <p>
            {t("privacy.summary")}
          </p>
        </div>
      </div>

      <article className="privacy-section">
        <div className="privacy-section-icon">
          <FiUser />
        </div>

        <div>
          <h2>{t("privacy.collect")}</h2>

          <p>
            {t("privacy.collectText")}
          </p>
        </div>
      </article>

      <article className="privacy-section">
        <div className="privacy-section-icon">
          <FiShield />
        </div>

        <div>
          <h2>{t("privacy.use")}</h2>

          <ul>
            <li>
              <FiCheck />
              <span>{t("privacy.use1")}</span>
            </li>

            <li>
              <FiCheck />
              <span>{t("privacy.use2")}</span>
            </li>

            <li>
              <FiCheck />
              <span>{t("privacy.use3")}</span>
            </li>

            <li>
              <FiCheck />
              <span>{t("privacy.use4")}</span>
            </li>
          </ul>
        </div>
      </article>

      <article className="privacy-section">
        <div>
          <h2>{t("privacy.protection")}</h2>

          <p>
            نعمل على اتخاذ إجراءات مناسبة للمساعدة في {t("privacy.protection")}
            المقدمة من العملاء ومنع استخدامها بطريقة غير مصرح بها.
          </p>
        </div>
      </article>

      <article className="privacy-section">
        <div>
          <h2>{t("privacy.sharing")}</h2>

          <p>
            قد تتم {t("privacy.sharing")} الضرورية مع الجهات التي تساعد في
            تنفيذ الطلب، مثل خدمات الشحن والتوصيل، وذلك بالقدر اللازم
            لإتمام الخدمة.
          </p>
        </div>
      </article>

      <article className="privacy-section">
        <div>
          <h2>{t("privacy.cookies")}</h2>

          <p>
            {t("privacy.cookiesText")}
          </p>
        </div>
      </article>

      <article className="privacy-section">
        <div>
          <h2>{t("privacy.rights")}</h2>

          <p>
            {t("privacy.rightsText")}
          </p>
        </div>
      </article>

      <div className="privacy-bottom">
        <div>
          <strong>{t("privacy.question")}</strong>
          <p>{t("privacy.backText")}</p>
        </div>

        <Link to="/">
          {t("privacy.home")}
          <FiArrowLeft />
        </Link>
      </div>
    </div>
  </section>

  <style>{`
    .privacy-page {
      direction: inherit;
      background: #ffffff;
      color: #171717;
      font-family: inherit;
    }

    .privacy-container {
      width: min(950px, calc(100% - 40px));
      margin: 0 auto;
    }

    .privacy-hero {
      padding: 80px 0;
      background: #f7f3ed;
      border-bottom: 1px solid #e7dfd5;
    }

    .privacy-hero span {
      color: #8a6f52;
      font-size: 13px;
      font-weight: 800;
      letter-spacing: 1px;
    }

    .privacy-hero h1 {
      margin: 18px 0 15px;
      font-size: clamp(40px, 6vw, 65px);
      line-height: 1.1;
      font-weight: 900;
    }

    .privacy-hero p {
      max-width: 700px;
      margin: 0;
      color: #6d6d6d;
      font-size: 18px;
      line-height: 1.9;
    }

    .privacy-main {
      padding: 70px 0 100px;
    }

    .privacy-intro {
      display: flex;
      align-items: flex-start;
      gap: 20px;
      padding: 30px;
      margin-bottom: 55px;
      background: #171717;
      color: #ffffff;
      border-radius: 24px;
    }

    .privacy-intro-icon,
    .privacy-section-icon {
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

    .privacy-intro h2 {
      margin: 0 0 10px;
      font-size: 21px;
    }

    .privacy-intro p {
      margin: 0;
      color: #c3c3c3;
      line-height: 1.9;
    }

    .privacy-section {
      display: grid;
      grid-template-columns: 52px 1fr;
      gap: 20px;
      padding: 35px 0;
      border-bottom: 1px solid #ece9e5;
    }

    .privacy-section h2 {
      margin: 0 0 14px;
      font-size: 23px;
    }

    .privacy-section p {
      margin: 0;
      color: #686868;
      line-height: 2;
      font-size: 15px;
    }

    .privacy-section ul {
      display: grid;
      gap: 14px;
      padding: 0;
      margin: 0;
      list-style: none;
    }

    .privacy-section li {
      display: flex;
      align-items: center;
      gap: 12px;
      color: #555;
    }

    .privacy-section li svg {
      color: #8a6f52;
      flex: 0 0 auto;
    }

    .privacy-bottom {
      margin-top: 45px;
      padding: 30px;
      background: #faf9f7;
      border: 1px solid #e8e3dc;
      border-radius: 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 25px;
    }

    .privacy-bottom strong {
      font-size: 19px;
    }

    .privacy-bottom p {
      margin: 8px 0 0;
      color: #777;
    }

    .privacy-bottom a {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 14px 21px;
      border-radius: 13px;
      background: #171717;
      color: #ffffff;
      text-decoration: none;
      font-weight: 800;
      white-space: nowrap;
    }

    @media (max-width: 650px) {
      .privacy-container {
        width: min(100% - 28px, 950px);
      }

      .privacy-hero {
        padding: 55px 0;
      }

      .privacy-main {
        padding: 50px 0 70px;
      }

      .privacy-intro {
        padding: 23px;
      }

      .privacy-section {
        grid-template-columns: 1fr;
        gap: 15px;
      }

      .privacy-section-icon {
        width: 46px;
        height: 46px;
        flex-basis: 46px;
      }

      .privacy-bottom {
        align-items: stretch;
        flex-direction: column;
      }

      .privacy-bottom a {
        justify-content: center;
      }
    }
  `}</style>
</main>
 

);
}
