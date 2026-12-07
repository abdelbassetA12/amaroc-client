import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import {
  FiArrowRight,
  FiCheck,
  FiChevronLeft,
  FiArrowLeft,
  FiLock,
  FiMapPin,
  FiPhone,
  FiMail,
  FiPackage,
  FiShoppingBag,
  FiTruck, 
  FiUser,
} from "react-icons/fi";
import { toast } from "react-hot-toast";
import { useCart } from "../../context/CartContext";
import { useI18n } from "../../i18n/I18nProvider";

export default function Checkout() {
  const { t, isRTL, language } = useI18n();
  const navigate = useNavigate();

  const {
    cartItems,
    subtotal,
    cartCount,
    isEmpty,
    clearCart,
  } = useCart();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    city: "",
    address: "",
    notes: "",
  });

  const [shippingMethod, setShippingMethod] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [shippingData, setShippingData] = useState(null);
  const [shippingLoading, setShippingLoading] = useState(true);
  const [shippingError, setShippingError] = useState("");

  useEffect(() => {
    let mounted = true;

    const loadShipping = async () => {
      try {
        setShippingLoading(true);
        setShippingError("");

        const response = await axios.get("http://localhost:5000/api/shipping");

        // API response shape: { success: true, shipping: { ... } }
        // Support both the current shape and the older { data: { ... } } shape.
        const payload = response.data?.data ?? response.data;
        const data = payload?.shipping ?? payload;

        const methods = Array.isArray(data?.methods)
          ? data.methods.filter((method) => method.enabled !== false)
          : [];

        if (!mounted) {
          return;
        }

        setShippingData({
          enabled: data?.enabled !== false,
          currency: data?.currency || "MAD",
          freeShipping: {
            enabled: data?.freeShipping?.enabled === true,
            minimumOrder: Number(
              data?.freeShipping?.minimumOrder || 0
            ),
          },
          methods,
        });

        setShippingMethod((current) =>
          methods.some((method) => method._id === current)
            ? current
            : methods[0]?._id || ""
        );
      } catch (error) {
        console.error("Shipping load error:", error);

        if (mounted) {
          setShippingData(null);
          setShippingError(t("storePages.shippingLoadError"));
        }
      } finally {
        if (mounted) {
          setShippingLoading(false);
        }
      }
    };

    loadShipping();

    return () => {
      mounted = false;
    };
  }, []);

  const shippingOptions = shippingData?.methods || [];

  const selectedShipping = useMemo(
    () =>
      shippingOptions.find(
        (method) => method._id === shippingMethod
      ) || null,
    [shippingOptions, shippingMethod]
  );

  const freeShippingEnabled =
    shippingData?.freeShipping?.enabled === true;

  const freeShippingMinimum = Number(
    shippingData?.freeShipping?.minimumOrder || 0
  );

  const hasFreeShipping =
    freeShippingEnabled &&
    Number(subtotal || 0) >= freeShippingMinimum &&
    selectedShipping?.freeShippingEligible === true;

  const shippingPrice = useMemo(() => {
    if (!selectedShipping) {
      return 0;
    }

    if (hasFreeShipping) {
      return 0;
    }

    return Number(selectedShipping.price || 0);
  }, [selectedShipping, hasFreeShipping]);

  const total = useMemo(() => {
    return Number(subtotal || 0) + shippingPrice;
  }, [subtotal, shippingPrice]);

  const freeShippingRemaining = useMemo(() => {
    return Math.max(
      0,
      freeShippingMinimum - Number(subtotal || 0)
    );
  }, [freeShippingMinimum, subtotal]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const validateForm = () => {
    const requiredFields = [
      {
        field: "firstName",
        message: t("storePages.firstNameRequired"),
      },
      {
        field: "lastName",
        message: t("storePages.lastNameRequired"),
      },
      {
        field: "phone",
        message: t("storePages.phoneRequired"),
      },
      {
        field: "city",
        message: t("storePages.cityRequired"),
      },
      {
        field: "address",
        message: t("storePages.addressRequired"),
      },
    ];

    for (const item of requiredFields) {
      if (!formData[item.field].trim()) {
        toast.error(item.message);
        return false;
      }
    }

    const phone = formData.phone.replace(/\s+/g, "");

    if (!/^(?:\+212|0)([5-7]\d{8})$/.test(phone)) {
      toast.error(t("storePages.invalidMoroccanPhone"));
      return false;
    }

    if (formData.email.trim()) {
      const emailRegex =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(formData.email.trim())) {
        toast.error(t("storePages.invalidEmail"));
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isEmpty || cartItems.length === 0) {
      toast.error(t("storePages.emptyCart"));
      navigate("/products");
      return;
    }

    if (!validateForm()) {
      return;
    }

    if (
      shippingLoading ||
      !shippingData?.enabled ||
      !selectedShipping
    ) {
      toast.error(t("storePages.chooseShipping"));
      return;
    }

    if (paymentMethod !== "cod") {
      toast.error(t("storePages.paymentUnavailable"));
      return;
    }

    setIsSubmitting(true);

    try {
      /*
       * مهم:
       * الأسعار النهائية والمخزون يتم التحقق منهما داخل Backend.
       * لذلك لا نعتمد على pricing القادم من الواجهة عند إنشاء الطلب.
       * نرسل فقط البيانات التي يحتاجها endpoint /api/orders.
       */

      const orderData = {
        customer: {
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim() || null,
        },

        shippingAddress: {
          city: formData.city.trim(),
          address: formData.address.trim(),
          notes: formData.notes.trim(),
        },

        shipping: {
          methodId: String(selectedShipping._id),
        },

        payment: {
          method: paymentMethod,
        },

        items: cartItems.map((item) => ({
          productId: String(item.productId),
          quantity: Math.max(1, Number(item.quantity || 1)),

          color:
            item.color !== undefined && item.color !== null
              ? typeof item.color === "object"
                ? item.color.name || null
                : String(item.color)
              : null,

          size:
            item.size !== undefined && item.size !== null
              ? typeof item.size === "object"
                ? item.size.name || null
                : String(item.size)
              : null,

          volume:
            item.volume !== undefined && item.volume !== null
              ? Number(item.volume)
              : null,

          volumeUnit: item.volumeUnit
            ? String(item.volumeUnit)
            : null,

          variantId: item.variantId
            ? String(item.variantId)
            : null,
        })),
      };

     
      const response = await axios.post(
        `http://localhost:5000/api/orders`,
        orderData,
        {
          headers: {
            "Content-Type": "application/json",
          },
          timeout: 30000,
        }
      );

      const payload = response.data?.data ?? response.data;
      const createdOrder = payload?.order ?? payload;

      if (
        !response.data?.success ||
        !createdOrder?.orderNumber
      ) {
        throw new Error("INVALID_ORDER_RESPONSE");
      }

      setOrderNumber(createdOrder.orderNumber);
      setOrderSuccess(true);

      clearCart();

      toast.success(t("storePages.orderSuccessToast"));
    } catch (error) {
      console.error("Checkout order creation error:", error);

      const status = error.response?.status;
      const serverMessage = error.response?.data?.message;

      if (status === 409) {
        toast.error(
          serverMessage ||
            t("storePages.quantityUnavailable")
        );
      } else if (status === 400) {
        toast.error(
          serverMessage ||
            t("storePages.reviewOrder")
        );
      } else if (status === 404) {
        toast.error(
          serverMessage ||
            t("storePages.productUnavailable")
        );
      } else if (error.code === "ECONNABORTED") {
        toast.error(
          t("storePages.requestTimeout")
        );
      } else if (!error.response) {
        toast.error(
          t("storePages.serverUnavailable")
        );
      } else {
        toast.error(
          serverMessage ||
            t("storePages.createOrderError")
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ============================================================
     SUCCESS
     ============================================================ */
 
 

  if (orderSuccess) {
  return (
    <main className="checkout-page" dir={isRTL ? "rtl" : "ltr"}>
      <section className="checkout-success">
        {/* Success Icon */}
        <div className="success-icon" aria-hidden="true">
          <FiCheck />
        </div>

        {/* Brand */}
        <span className="success-eyebrow">
          SBOY
        </span>

        {/* Title */}
        <h1>{t("storePages.orderSuccess")}</h1>

        {/* Description */}
        <p className="success-description">
          {t("storePages.thankYouOrder")}
        </p>

        {/* Order Number */}
        <div className="success-order-number">
          <span>{t("storePages.orderNumber")}</span>

          <strong dir="ltr">
            {orderNumber}
          </strong>
        </div>

        {/* Tracking Notice */}
        <div className="tracking-notice">
          <div className="tracking-notice-icon">
            <FiTruck />
          </div>

          <div className="tracking-notice-content">
            <h2>{t("storePages.followOrder")}</h2>

            <p>
              {t("storePages.trackDescription")}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="success-actions">
          {/* Primary Tracking Action */}
          <Link
            to="/track-order"
            className="success-track-button"
          >
            <FiTruck aria-hidden="true" />

            <span>{t("storePages.trackOrder")}</span>

            <FiArrowLeft
              className="success-action-arrow"
              aria-hidden="true"
            />
          </Link>

          {/* Shopping Action */}
          <Link
            to="/products"
            className="success-primary"
          >
            {t("storePages.continueShopping")}
          </Link>

          {/* Home Action */}
          <Link
            to="/"
            className="success-secondary"
          >
            {t("storePages.backHome")}
          </Link>
        </div>

        {/* Inline Styles */}
        <style>{`
          .checkout-page {
            width: 100%;
            min-height: 70vh;
            direction: inherit;
            background: #fafafa;
            color: #171717;
            font-family:
              "Cairo",
              "Tajawal",
              Arial,
              sans-serif;
          }

          .checkout-success {
            width: min(620px, calc(100% - 32px));
            margin: 0 auto;
            padding: 90px 0 100px;
            text-align: center;
          }

          .success-icon {
            width: 76px;
            height: 76px;
            margin: 0 auto 24px;
            border-radius: 50%;
            background: #111;
            color: #fff;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .success-icon svg {
            width: 34px;
            height: 34px;
            stroke-width: 2;
          }

          .success-eyebrow {
            display: inline-block;
            color: #777;
            font-size: 11px;
            letter-spacing: 0.18em;
            font-weight: 700;
          }

          .checkout-success h1 {
            margin: 12px 0;
            font-size: clamp(28px, 5vw, 42px);
            line-height: 1.5;
            font-weight: 700;
            letter-spacing: -0.5px;
          }

          .success-description {
            width: 100%;
            max-width: 500px;
            margin: 0 auto;
            color: #777;
            font-size: 14px;
            line-height: 2.1;
          }

          /* Order Number */

          .success-order-number {
            width: 100%;
            margin: 30px auto 0;
            padding: 18px 22px;
            border: 1px solid #e5e5e5;
            background: #fff;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 20px;
            box-sizing: border-box;
          }

          .success-order-number span {
            color: #888;
            font-size: 12px;
            font-weight: 500;
          }

          .success-order-number strong {
            color: #171717;
            font-size: 15px;
            font-weight: 700;
            letter-spacing: 0.06em;
            overflow-wrap: anywhere;
          }

          /* Tracking Notice */

          .tracking-notice {
            width: 100%;
            margin-top: 16px;
            padding: 20px;
            box-sizing: border-box;
            display: flex;
            align-items: flex-start;
            gap: 14px;
            text-align: right;
            border: 1px solid #e8e8e8;
            background: #f5f5f3;
          }

          .tracking-notice-icon {
            width: 42px;
            height: 42px;
            flex: 0 0 42px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #fff;
            color: #222;
            border: 1px solid #e5e5e5;
          }

          .tracking-notice-icon svg {
            width: 19px;
            height: 19px;
          }

          .tracking-notice-content {
            min-width: 0;
            flex: 1;
          }

          .tracking-notice-content h2 {
            margin: 0 0 5px;
            color: #222;
            font-size: 14px;
            font-weight: 700;
            line-height: 1.8;
          }

          .tracking-notice-content p {
            margin: 0;
            color: #777;
            font-size: 12px;
            line-height: 2;
          }

          /* Actions */

          .success-actions {
            width: 100%;
            margin-top: 28px;
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
          }

          .success-actions a {
            box-sizing: border-box;
            min-height: 50px;
            padding: 12px 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 9px;
            text-decoration: none;
            font-family: inherit;
            font-size: 13px;
            font-weight: 600;
            line-height: 1.5;
            transition:
              background-color 0.2s ease,
              border-color 0.2s ease,
              color 0.2s ease,
              transform 0.2s ease;
          }

          .success-actions a:focus-visible {
            outline: 2px solid #111;
            outline-offset: 4px;
          }

          /* Track Order */

          .success-track-button {
            grid-column: 1 / -1;
            width: 100%;
            min-height: 56px !important;
            background: #111;
            color: #fff;
            border: 1px solid #111;
          }

          .success-track-button > svg:first-child {
            width: 18px;
            height: 18px;
            flex-shrink: 0;
          }

          .success-action-arrow {
            width: 16px;
            height: 16px;
            margin-right: 4px;
            transition: transform 0.2s ease;
          }

          .success-track-button:hover {
            background: #2d2d2d;
            border-color: #2d2d2d;
          }

          .success-track-button:hover
          .success-action-arrow {
            transform: translateX(-4px);
          }

          /* Continue Shopping */

          .success-primary {
            background: #fff;
            color: #171717;
            border: 1px solid #dcdcdc;
          }

          .success-primary:hover {
            background: #f3f3f3;
            border-color: #cfcfcf;
          }

          /* Home */

          .success-secondary {
            background: #fff;
            color: #555;
            border: 1px solid #dcdcdc;
          }

          .success-secondary:hover {
            background: #f3f3f3;
            color: #171717;
            border-color: #cfcfcf;
          }

          /* Tablet */

          @media (max-width: 640px) {
            .checkout-success {
              padding: 70px 0 80px;
            }

            .success-order-number {
              padding: 16px;
            }

            .tracking-notice {
              padding: 16px;
            }

            .success-actions {
              gap: 9px;
            }
          }

          /* Mobile */

          @media (max-width: 520px) {
            .checkout-success {
              width: min(100% - 28px, 620px);
              padding: 60px 0 70px;
            }

            .success-icon {
              width: 68px;
              height: 68px;
              margin-bottom: 20px;
            }

            .success-icon svg {
              width: 30px;
              height: 30px;
            }

            .checkout-success h1 {
              margin-top: 10px;
              font-size: 28px;
              line-height: 1.6;
            }

            .success-description {
              font-size: 13px;
              line-height: 2;
            }

            .success-order-number {
              flex-direction: column;
              align-items: center;
              justify-content: center;
              gap: 8px;
              padding: 16px 12px;
            }

            .success-order-number strong {
              max-width: 100%;
              font-size: 14px;
              text-align: center;
            }

            .tracking-notice {
              align-items: flex-start;
              gap: 11px;
              padding: 15px;
            }

            .tracking-notice-icon {
              width: 36px;
              height: 36px;
              flex-basis: 36px;
            }

            .tracking-notice-content h2 {
              font-size: 13px;
            }

            .tracking-notice-content p {
              font-size: 11px;
              line-height: 2;
            }

            .success-actions {
              grid-template-columns: 1fr;
              gap: 10px;
              margin-top: 24px;
            }

            .success-track-button {
              grid-column: auto;
              min-height: 54px !important;
            }

            .success-primary,
            .success-secondary {
              min-height: 50px;
            }
          }

          /* Small Mobile */

          @media (max-width: 360px) {
            .checkout-success {
              width: calc(100% - 24px);
            }

            .checkout-success h1 {
              font-size: 25px;
            }

            .tracking-notice-content p {
              font-size: 10px;
            }
          }

          /* Reduced Motion */

          @media (prefers-reduced-motion: reduce) {
            .success-actions a,
            .success-action-arrow {
              transition: none;
            }
          }
        `}</style>
      </section>
    </main>
  );
}

  /* ============================================================
     EMPTY CART
     ============================================================ */

  if (isEmpty) {
    return (
      <main className="checkout-page" dir={isRTL ? "rtl" : "ltr"}>
        <section className="checkout-empty">
          <div className="empty-icon">
            <FiShoppingBag />
          </div>

          <span>
            SBOY
          </span>

          <h1>
            {t("storePages.cartEmptyTitle")}
          </h1>

          <p>
            {t("storePages.cannotCheckout")}
          </p>

          <Link
            to="/products"
            className="empty-shopping-button"
          >
            {t("storePages.backToProducts")}
          </Link>
        </section>

        <style>{`
          .checkout-page {
            width: 100%;
            min-height: 70vh;
            direction: inherit;
            background: #fafafa;
            color: #171717;
            font-family:
              "Cairo",
              "Tajawal",
              Arial,
              sans-serif;
          }

          .checkout-empty {
            min-height: 65vh;
            width: min(600px, calc(100% - 32px));
            margin: 0 auto;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            text-align: center;
          }

          .empty-icon {
            width: 70px;
            height: 70px;
            border: 1px solid #ddd;
            background: #fff;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 22px;
          }

          .empty-icon svg {
            width: 28px;
            height: 28px;
          }

          .checkout-empty > span {
            color: #777;
            font-size: 11px;
            letter-spacing: .18em;
            font-weight: 700;
          }

          .checkout-empty h1 {
            margin: 10px 0;
            font-size: 34px;
          }

          .checkout-empty p {
            margin: 0;
            color: #777;
            font-size: 13px;
            line-height: 2;
          }

          .empty-shopping-button {
            margin-top: 25px;
            min-height: 48px;
            padding: 0 28px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            background: #111;
            color: #fff;
            text-decoration: none;
            font-size: 13px;
            font-weight: 600;
          }
        `}</style>
      </main>
    );
  }

  /* ============================================================
     CHECKOUT
     ============================================================ */

  return (
    <main className="checkout-page" dir={isRTL ? "rtl" : "ltr"}>
      <div className="checkout-container">

        <div className="checkout-top">
          <div>
            <span>
              SBOY
            </span>

            <h1>
              {t("storePages.checkout")}
            </h1>
          </div>

          <Link
            to="/products"
            className="continue-shopping"
          >
            <FiArrowRight />
            {t("storePages.continueShopping")}
          </Link>
        </div>

        <div className="checkout-layout">

          {/* =====================================================
              CHECKOUT FORM
          ===================================================== */}

          <form
            id="checkout-form"
            className="checkout-form"
            onSubmit={handleSubmit}
          >

            {/* CUSTOMER INFORMATION */}

            <section className="checkout-card">
              <div className="card-heading">
                <div className="heading-icon">
                  <FiUser />
                </div>

                <div>
                  <h2>
                    {t("storePages.customerInfo")}
                  </h2>

                  <p>
                    {t("storePages.contactInfoHelp")}
                  </p>
                </div>
              </div>

              <div className="form-grid two-columns">

                <label className="form-field">
                  <span>
                    {t("storePages.firstName")}
                    <b>*</b>
                  </span>

                  <div className="input-wrapper">
                    <FiUser />

                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      placeholder={t("storePages.firstName")}
                      autoComplete="given-name"
                    />
                  </div>
                </label>

                <label className="form-field">
                  <span>
                    {t("storePages.lastName")}
                    <b>*</b>
                  </span>

                  <div className="input-wrapper">
                    <FiUser />

                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      placeholder={t("storePages.lastName")}
                      autoComplete="family-name"
                    />
                  </div>
                </label>

                <label className="form-field">
                  <span>
                    {t("storePages.phone")}
                    <b>*</b>
                  </span>

                  <div className="input-wrapper">
                    <FiPhone />

                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="06XXXXXXXX"
                      autoComplete="tel"
                      dir="ltr"
                    />
                  </div>
                </label>

                <label className="form-field">
                  <span>
                    {t("storePages.email")}

                    <small>
                      {t("storePages.optional")}
                    </small>
                  </span>

                  <div className="input-wrapper">
                    <FiMail />

                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="example@email.com"
                      autoComplete="email"
                      dir="ltr"
                    />
                  </div>
                </label>

              </div>
            </section>

            {/* SHIPPING ADDRESS */}

            <section className="checkout-card">
              <div className="card-heading">
                <div className="heading-icon">
                  <FiMapPin />
                </div>

                <div>
                  <h2>
                    {t("storePages.deliveryAddress")}
                  </h2>

                  <p>
                    {t("storePages.whereSend")}
                  </p>
                </div>
              </div>

              <div className="form-grid">

                <label className="form-field">
                  <span>
                    {t("storePages.city")}
                    <b>*</b>
                  </span>

                  <div className="input-wrapper">
                    <FiMapPin />

                    <select
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                    >
                      <option value="">
                        {t("storePages.chooseCity")}
                      </option>

                      <option value="الدار البيضاء">
                        {t("storePages.casablanca")}
                      </option>

                      <option value="الرباط">
                        {t("storePages.rabat")}
                      </option>

                      <option value="مراكش">
                        {t("storePages.marrakech")}
                      </option>

                      <option value="طنجة">
                        {t("storePages.tangier")}
                      </option>

                      <option value="فاس">
                        {t("storePages.fes")}
                      </option>

                      <option value="أكادير">
                        {t("storePages.agadir")}
                      </option>

                      <option value="مكناس">
                        {t("storePages.meknes")}
                      </option>

                      <option value="وجدة">
                        {t("storePages.oujda")}
                      </option>

                      <option value="تطوان">
                        {t("storePages.tetouan")}
                      </option>

                      <option value="القنيطرة">
                        {t("storePages.kenitra")}
                      </option>

                      <option value="الجديدة">
                        {t("storePages.elJadida")}
                      </option>

                      <option value="آسفي">
                        {t("storePages.safi")}
                      </option>

                      <option value="بني ملال">
                        {t("storePages.beniMellal")}
                      </option>

                      <option value="خريبكة">
                        {t("storePages.khouribga")}
                      </option>

                      <option value="أخرى">
                        {t("storePages.otherCity")}
                      </option>
                    </select>
                  </div>
                </label>

                <label className="form-field">
                  <span>
                    {t("storePages.detailedAddress")}
                    <b>*</b>
                  </span>

                  <div className="input-wrapper textarea-wrapper">
                    <FiMapPin />

                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder={t("storePages.addressPlaceholder")}
                      rows="3"
                      autoComplete="street-address"
                    />
                  </div>
                </label>

                <label className="form-field">
                  <span>
                    {t("storePages.orderNotes")}

                    <small>
                      {t("storePages.optional")}
                    </small>
                  </span>

                  <div className="input-wrapper textarea-wrapper">
                    <FiPackage />

                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      placeholder={t("storePages.notesPlaceholder")}
                      rows="3"
                    />
                  </div>
                </label>

              </div>
            </section>

            {/* SHIPPING METHOD */}

            <section className="checkout-card">
              <div className="card-heading">
                <div className="heading-icon">
                  <FiTruck />
                </div>

                <div>
                  <h2>
                    {t("storePages.shippingMethod")}
                  </h2>

                  <p>
                    {t("storePages.chooseShippingMethod")}
                  </p>
                </div>
              </div>

              {shippingLoading ? (
                <div className="shipping-state">
                  {t("storePages.loadingShipping")}
                </div>
              ) : shippingError ? (
                <div className="shipping-state error">
                  {shippingError}
                </div>
              ) : !shippingData?.enabled ? (
                <div className="shipping-state">
                  {t("storePages.shippingUnavailable")}
                </div>
              ) : shippingOptions.length === 0 ? (
                <div className="shipping-state">
                  {t("storePages.noShippingMethods")}
                </div>
              ) : (
                <>
                  <div className="shipping-options">
                    {shippingOptions.map((option) => {
                      const isSelected =
                        shippingMethod === option._id;

                      const isFree =
                        freeShippingEnabled &&
                        Number(subtotal || 0) >=
                          freeShippingMinimum &&
                        option.freeShippingEligible === true;

                      const delivery = option.delivery;
                      const localizedName = option.translations?.name?.[language] || option.name;
                      const localizedDescription = option.translations?.description?.[language] || option.description || "";
                      const deliveryUnit = ["hours", "days", "weeks"].includes(delivery?.unit) ? t(`common.${delivery.unit}`) : delivery?.unit;
                      const deliveryText =
                        delivery?.min !== undefined &&
                        delivery?.max !== undefined
                          ? `${t("storePages.deliveryWithin")} ${delivery.min}–${delivery.max} ${deliveryUnit || t("common.days")}`
                          : localizedDescription;

                      return (
                        <label
                          key={option._id}
                          className={
                            isSelected
                              ? "shipping-option active"
                              : "shipping-option"
                          }
                        >
                          <input
                            type="radio"
                            name="shippingMethod"
                            value={option._id}
                            checked={isSelected}
                            onChange={(event) =>
                              setShippingMethod(
                                event.target.value
                              )
                            }
                          />

                          <div className="shipping-radio">
                            <span />
                          </div>

                          <div className="shipping-option-info">
                            <strong>
                              {localizedName}
                            </strong>

                            <span>
                              {deliveryText}
                            </span>
                          </div>

                          <div className="shipping-option-price">
                            {isFree
                              ? t("storePages.free")
                              : `${Number(
                                  option.price || 0
                                ).toFixed(2)} ${
                                  option.currency ||
                                  shippingData.currency ||
                                  "MAD"
                                }`}
                          </div>
                        </label>
                      );
                    })}
                  </div>

                  {freeShippingEnabled &&
                    freeShippingMinimum > 0 &&
                    Number(subtotal || 0) <
                      freeShippingMinimum && (
                      <div className="free-shipping-note">
                        <FiTruck />

                        <span>
                          {t("storePages.add")}{" "}
                          <strong>
                            {freeShippingRemaining.toFixed(2)}{" "}
                            {shippingData.currency || "MAD"}
                          </strong>{" "}
                          {t("storePages.forFreeShipping")}
                        </span>
                      </div>
                    )}

                  {hasFreeShipping && (
                    <div className="free-shipping-note success">
                      <FiCheck />

                      <span>
                        {t("storePages.congratulations")}
                        <strong>
                          {" "}
                          {t("storePages.freeShipping")}
                        </strong>
                        .
                      </span>
                    </div>
                  )}
                </>
              )}
            </section>

            {/* PAYMENT */}

            <section className="checkout-card">
              <div className="card-heading">
                <div className="heading-icon">
                  <FiLock />
                </div>

                <div>
                  <h2>
                    {t("storePages.paymentMethod")}
                  </h2>

                  <p>
                    {t("storePages.choosePayment")}
                  </p>
                </div>
              </div>

              <div className="payment-options">

                <label
                  className={
                    paymentMethod === "cod"
                      ? "payment-option active"
                      : "payment-option"
                  }
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={
                      paymentMethod === "cod"
                    }
                    onChange={(event) =>
                      setPaymentMethod(
                        event.target.value
                      )
                    }
                  />

                  <div className="payment-check">
                    <FiCheck />
                  </div>

                  <div>
                    <strong>
                      {t("storePages.cashOnDelivery")}
                    </strong>

                    <span>
                      {t("storePages.payCashDelivery")}
                    </span>
                  </div>
                </label>

              </div>

              <div className="secure-payment">
                <FiLock />

                <span>
                  {t("storePages.secureData")}
                </span>
              </div>
            </section>

            {/* MOBILE SUBMIT */}

            <button
              type="submit"
              className="mobile-submit"
              disabled={
                isSubmitting ||
                shippingLoading ||
                !shippingData?.enabled ||
                !selectedShipping
              }
            >
              {shippingLoading
                ? t("storePages.loadingShippingShort")
                : isSubmitting
                  ? t("storePages.confirmingOrder")
                  : `${t("storePages.confirmOrder")} • ${total.toFixed(2)} ${
                      shippingData?.currency || "MAD"
                    }`}
            </button>

          </form>

          {/* =====================================================
              ORDER SUMMARY
          ===================================================== */}

          <aside className="order-summary">
            <div className="summary-card">

              <div className="summary-heading">
                <div>
                  <span>
                    {t("storePages.yourOrder")}
                  </span>

                  <h2>
                    {t("storePages.orderSummary")}
                  </h2>
                </div>

                <span className="summary-count">
                  {cartCount}{" "}
                  {cartCount === 1
                    ? t("storePages.product")
                    : t("storePages.products")}
                </span>
              </div>

              <div className="summary-items">

                {cartItems.map((item) => (
                  <div
                    className="summary-item"
                    key={item.itemKey}
                  >

                    <Link
                      to={`/products/${item.slug}`}
                      className="summary-image"
                    >
                      <img
                        src={item.thumbnail}
                        alt={item.name}
                      />

                      <span>
                        {item.quantity}
                      </span>
                    </Link>

                    <div className="summary-item-info">

                      <Link
                        to={`/products/${item.slug}`}
                      >
                        {item.name}
                      </Link>

                      {/* =================================================
                          PRODUCT VARIANTS

                          {t("storePages.supports")}
                          - {t("storePages.color")}
                          - {t("storePages.size")}
                          - {t("storePages.perfumeSize")}
                      ================================================= */}

                      {(item.color ||
                        item.size ||
                        item.volume) && (
                        <div className="summary-variants">

                          {item.color && (
                            <span>
                              {typeof item.color ===
                              "object"
                                ? item.color.name
                                : item.color}
                            </span>
                          )}

                          {item.color &&
                            item.size && (
                              <i>
                                •
                              </i>
                            )}

                          {item.size && (
                            <span>
                              {typeof item.size ===
                              "object"
                                ? item.size.name
                                : item.size}
                            </span>
                          )}

                          {(item.color ||
                            item.size) &&
                            item.volume !==
                              null &&
                            item.volume !==
                              undefined && (
                              <i>
                                •
                              </i>
                            )}

                          {item.volume !==
                            null &&
                            item.volume !==
                              undefined && (
                              <span>
                                {item.volume}{" "}
                                {item.volumeUnit ||
                                  "ml"}
                              </span>
                            )}

                        </div>
                      )}

                      <span className="summary-item-price">
                        {Number(
                          item.price || 0
                        ).toFixed(2)}{" "}
                        {item.currency || "MAD"}
                      </span>

                    </div>

                    <strong className="summary-line-total">
                      {(
                        Number(
                          item.price || 0
                        ) *
                        Number(
                          item.quantity || 0
                        )
                      ).toFixed(2)}{" "}
                      {item.currency || "MAD"}
                    </strong>

                  </div>
                ))}

              </div>

              <div className="summary-divider" />

              <div className="summary-row">
                <span>
                  {t("storePages.productsLabel")}
                </span>

                <strong>
                  {Number(
                    subtotal || 0
                  ).toFixed(2)}{" "}
                  {shippingData?.currency || "MAD"}
                </strong>
              </div>

              <div className="summary-row">
                <span>
                  {t("storePages.shipping")}
                </span>

                <strong>
                  {shippingPrice === 0
                    ? selectedShipping
                      ? t("storePages.free")
                      : "—"
                    : `${shippingPrice.toFixed(
                        2
                      )} ${
                        selectedShipping?.currency ||
                        shippingData?.currency ||
                        "MAD"
                      }`}
                </strong>
              </div>

              <div className="summary-divider" />

              <div className="summary-total">
                <div>
                  <span>
                    {t("storePages.total")}
                  </span>

                  <small>
                    {t("storePages.includesShipping")}
                  </small>
                </div>

                <strong>
                  {total.toFixed(2)}{" "}
                  {shippingData?.currency || "MAD"}
                </strong>
              </div>

              <button
                type="submit"
                form="checkout-form"
                className="desktop-submit"
                disabled={
                  isSubmitting ||
                  shippingLoading ||
                  !shippingData?.enabled ||
                  !selectedShipping
                }
              >
                {shippingLoading
                  ? t("storePages.loadingShippingShort")
                  : isSubmitting
                    ? t("storePages.confirmingOrder")
                    : t("storePages.confirmOrder")}

                {!isSubmitting && (
                  <FiChevronLeft />
                )}
              </button>

              <div className="summary-security">
                <FiLock />

                <span>
                  {t("storePages.securePurchase")}
                </span>
              </div>

            </div>

            <Link
              to="/products"
              className="back-to-shopping"
            >
              <FiArrowRight />
              {t("storePages.backToShopping")}
            </Link>
          </aside>

        </div>
      </div>

      <style>{`
        .checkout-page {
          width: 100%;
          min-height: 75vh;
          direction: inherit;
          background: #fafafa;
          color: #171717;
          font-family:
            "Cairo",
            "Tajawal",
            Arial,
            sans-serif;
        }

        .checkout-container {
          width: min(
            1200px,
            calc(100% - 48px)
          );
          margin: 0 auto;
          padding: 100px 0 90px;
        }

        .checkout-top {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 30px;
          margin-bottom: 35px;
        }

        .checkout-top > div > span {
          color: #777;
          font-size: 10px;
          letter-spacing: .18em;
          font-weight: 700;
        }

        .checkout-top h1 {
          margin: 8px 0 0;
          font-size: 34px;
          line-height: 1.3;
          font-weight: 650;
        }

        .continue-shopping {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #333;
          text-decoration: none;
          font-size: 12px;
          border-bottom: 1px solid #333;
          padding-bottom: 5px;
        }

        .continue-shopping svg {
          width: 14px;
          height: 14px;
        }

        .checkout-layout {
          display: grid;
          grid-template-columns:
            minmax(0, 1fr)
            390px;
          gap: 28px;
          align-items: start;
        }

        .checkout-form {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .checkout-card {
          background: #fff;
          border: 1px solid #e6e6e6;
          padding: 28px;
        }

        .card-heading {
          display: flex;
          align-items: center;
          gap: 13px;
          padding-bottom: 23px;
          margin-bottom: 23px;
          border-bottom: 1px solid #ededed;
        }

        .heading-icon {
          width: 40px;
          height: 40px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #111;
          color: #fff;
        }

        .heading-icon svg {
          width: 17px;
          height: 17px;
        }

        .card-heading h2 {
          margin: 0;
          font-size: 15px;
          font-weight: 650;
        }

        .card-heading p {
          margin: 4px 0 0;
          color: #888;
          font-size: 11px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 19px;
        }

        .form-grid.two-columns {
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
        }

        .form-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .form-field > span {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 11px;
          font-weight: 600;
          color: #333;
        }

        .form-field > span b {
          color: #b42318;
          font-weight: 600;
        }

        .form-field > span small {
          color: #999;
          font-size: 9px;
          font-weight: 400;
          margin-right: auto;
        }

        .input-wrapper {
          min-height: 48px;
          position: relative;
          display: flex;
          align-items: center;
          border: 1px solid #ddd;
          background: #fff;
          transition:
            border-color .2s ease,
            box-shadow .2s ease;
        }

        .input-wrapper:focus-within {
          border-color: #111;
          box-shadow:
            0 0 0 3px rgba(0,0,0,.04);
        }

        .input-wrapper > svg {
          width: 15px;
          height: 15px;
          color: #888;
          margin: 0 13px;
          flex-shrink: 0;
        }

        .input-wrapper input,
        .input-wrapper select,
        .input-wrapper textarea {
          width: 100%;
          border: none;
          outline: none;
          background: transparent;
          color: #222;
          font-family: inherit;
          font-size: 12px;
        }

        .input-wrapper input,
        .input-wrapper select {
          height: 46px;
        }

        .input-wrapper select {
          cursor: pointer;
        }

        .input-wrapper textarea {
          resize: vertical;
          min-height: 80px;
          padding: 13px 0;
          line-height: 1.8;
        }

        .textarea-wrapper {
          align-items: flex-start;
        }

        .textarea-wrapper > svg {
          margin-top: 16px;
        }

        .shipping-state {
          padding: 16px;
          border: 1px dashed #ddd;
          background: #fafafa;
          color: #777;
          text-align: center;
          font-size: 12px;
        }

        .shipping-state.error {
          border-color: #ead6d3;
          background: #fffafa;
          color: #a33a2b;
        }

        .shipping-options,
        .payment-options {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .shipping-option {
          position: relative;
          min-height: 74px;
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 14px 15px;
          border: 1px solid #ddd;
          background: #fff;
          cursor: pointer;
          transition:
            border-color .2s ease,
            background .2s ease;
        }

        .shipping-option:hover {
          border-color: #aaa;
        }

        .shipping-option.active {
          border-color: #111;
          background: #fafafa;
        }

        .shipping-option input,
        .payment-option input {
          position: absolute;
          opacity: 0;
          pointer-events: none;
        }

        .shipping-radio {
          width: 18px;
          height: 18px;
          border: 1px solid #aaa;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .shipping-option.active
        .shipping-radio {
          border-color: #111;
        }

        .shipping-option.active
        .shipping-radio span {
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: #111;
        }

        .shipping-option-info {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .shipping-option-info strong {
          font-size: 12px;
          font-weight: 650;
        }

        .shipping-option-info span {
          color: #888;
          font-size: 10px;
        }

        .shipping-option-price {
          white-space: nowrap;
          font-size: 11px;
          font-weight: 650;
        }

        .free-shipping-note {
          margin-top: 15px;
          min-height: 42px;
          padding: 0 12px;
          display: flex;
          align-items: center;
          gap: 8px;
          background: #f7f7f7;
          color: #777;
          font-size: 10px;
        }

        .free-shipping-note svg {
          width: 14px;
          height: 14px;
          flex-shrink: 0;
        }

        .free-shipping-note strong {
          color: #222;
        }

        .free-shipping-note.success {
          color: #267a3d;
        }

        .free-shipping-note.success strong {
          color: #267a3d;
        }

        .payment-option {
          position: relative;
          min-height: 72px;
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 14px 15px;
          border: 1px solid #ddd;
          background: #fff;
          cursor: pointer;
          transition: border-color .2s ease;
        }

        .payment-option:hover,
        .payment-option.active {
          border-color: #111;
        }

        .payment-check {
          width: 19px;
          height: 19px;
          border: 1px solid #aaa;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .payment-option.active
        .payment-check {
          background: #111;
          border-color: #111;
          color: #fff;
        }

        .payment-check svg {
          width: 12px;
          height: 12px;
          opacity: 0;
        }

        .payment-option.active
        .payment-check svg {
          opacity: 1;
        }

        .payment-option > div:last-child {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .payment-option strong {
          font-size: 12px;
        }

        .payment-option span {
          color: #888;
          font-size: 10px;
        }

        .secure-payment {
          margin-top: 14px;
          display: flex;
          align-items: center;
          gap: 7px;
          color: #888;
          font-size: 10px;
        }

        .secure-payment svg {
          width: 13px;
          height: 13px;
        }

        .order-summary {
          position: sticky;
          top: 20px;
        }

        .summary-card {
          background: #fff;
          border: 1px solid #e2e2e2;
          padding: 26px;
        }

        .summary-heading {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 15px;
          padding-bottom: 20px;
          border-bottom: 1px solid #e9e9e9;
        }

        .summary-heading > div > span {
          color: #888;
          font-size: 10px;
        }

        .summary-heading h2 {
          margin: 5px 0 0;
          font-size: 20px;
          font-weight: 650;
        }

        .summary-count {
          color: #777;
          font-size: 10px;
          padding-top: 5px;
          white-space: nowrap;
        }

        .summary-items {
          display: flex;
          flex-direction: column;
        }

        .summary-item {
          min-height: 92px;
          padding: 15px 0;
          display: flex;
          align-items: center;
          gap: 11px;
          border-bottom: 1px solid #ededed;
        }

        .summary-image {
          position: relative;
          width: 66px;
          height: 74px;
          flex-shrink: 0;
          background: #f6f6f6;
          overflow: visible;
        }

        .summary-image img {
          width: 100%;
          height: 100%;
          display: block;
          object-fit: cover;
        }

        .summary-image > span {
          position: absolute;
          top: -7px;
          left: -7px;
          min-width: 20px;
          height: 20px;
          padding: 0 5px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #111;
          color: #fff;
          font-size: 9px;
          font-weight: 600;
        }

        .summary-item-info {
          min-width: 0;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .summary-item-info > a {
          color: #222;
          text-decoration: none;
          font-size: 11px;
          font-weight: 600;
          line-height: 1.6;
        }

        .summary-variants {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #999;
          font-size: 9px;
          flex-wrap: wrap;
        }

        .summary-variants i {
          font-style: normal;
        }

        .summary-item-price {
          color: #777;
          font-size: 9px;
        }

        .summary-line-total {
          white-space: nowrap;
          font-size: 10px;
          font-weight: 650;
        }

        .summary-divider {
          height: 1px;
          background: #e7e7e7;
          margin: 4px 0;
        }

        .summary-row {
          min-height: 40px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          font-size: 11px;
        }

        .summary-row span {
          color: #888;
        }

        .summary-row strong {
          font-weight: 600;
        }

        .summary-total {
          padding: 17px 0 5px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        .summary-total > div {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .summary-total span {
          font-size: 14px;
          font-weight: 650;
        }

        .summary-total small {
          color: #999;
          font-size: 9px;
        }

        .summary-total strong {
          font-size: 21px;
          font-weight: 700;
        }

        .desktop-submit,
        .mobile-submit {
          width: 100%;
          min-height: 53px;
          border: none;
          background: #111;
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          font-family: inherit;
          font-size: 12px;
          font-weight: 650;
          cursor: pointer;
          transition: background .2s ease;
        }

        .desktop-submit {
          margin-top: 20px;
        }

        .desktop-submit:hover,
        .mobile-submit:hover {
          background: #292929;
        }

        .desktop-submit:disabled,
        .mobile-submit:disabled {
          opacity: .55;
          cursor: not-allowed;
        }

        .desktop-submit svg {
          width: 16px;
          height: 16px;
        }

        .summary-security {
          margin-top: 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          color: #999;
          font-size: 9px;
        }

        .summary-security svg {
          width: 12px;
          height: 12px;
        }

        .back-to-shopping {
          margin-top: 12px;
          min-height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          border: 1px solid #ddd;
          background: #fff;
          color: #333;
          text-decoration: none;
          font-size: 11px;
        }

        .back-to-shopping svg {
          width: 14px;
          height: 14px;
        }

        .mobile-submit {
          display: none;
        }

        @media (max-width: 1050px) {
          .checkout-layout {
            grid-template-columns:
              minmax(0, 1fr)
              340px;
            gap: 20px;
          }

          .checkout-card {
            padding: 23px;
          }

          .summary-card {
            padding: 22px;
          }
        }

        @media (max-width: 850px) {
          .checkout-layout {
            grid-template-columns: 1fr;
          }

          .order-summary {
            position: static;
            order: -1;
          }

          .summary-card {
            padding: 23px;
          }

          .desktop-submit {
            display: none;
          }

          .mobile-submit {
            display: flex;
          }
        }

        @media (max-width: 600px) {
          .checkout-container {
            width: calc(100% - 30px);
            padding: 28px 0 60px;
          }

          .checkout-top {
            align-items: flex-start;
            flex-direction: column;
            gap: 18px;
            margin-bottom: 25px;
          }

          .checkout-top h1 {
            font-size: 29px;
          }

          .continue-shopping {
            font-size: 11px;
          }

          .checkout-card {
            padding: 19px;
          }

          .form-grid.two-columns {
            grid-template-columns: 1fr;
          }

          .card-heading {
            padding-bottom: 18px;
            margin-bottom: 18px;
          }

          .heading-icon {
            width: 36px;
            height: 36px;
          }

          .shipping-option {
            padding: 12px;
          }

          .shipping-option-price {
            font-size: 10px;
          }

          .summary-card {
            padding: 19px;
          }

          .summary-item {
            gap: 9px;
          }

          .summary-image {
            width: 58px;
            height: 66px;
          }

          .summary-line-total {
            font-size: 9px;
          }

          .summary-total strong {
            font-size: 18px;
          }
        }

        @media (max-width: 420px) {
          .checkout-container {
            width: calc(100% - 24px);
          }

          .checkout-card {
            padding: 16px;
          }

          .summary-card {
            padding: 16px;
          }

          .shipping-option-info span {
            display: none;
          }

          .summary-item-price {
            font-size: 8px;
          }
        }
      `}</style>
    </main>
  );
}
