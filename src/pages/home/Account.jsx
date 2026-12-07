import { useI18n } from "../../i18n/I18nProvider";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Account() {
  const { user, loading, login, register, logout } = useAuth();
  const { t, isRTL } = useI18n();
  const [mode, setMode] = useState("login");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(formData.entries());
    try {
      if (mode === "login") {
        const result = await login(payload);
        if (!result?.success) throw new Error(result?.error || t("account.signInError"));
      } else {
        await register(payload);
      }
      setMessage(mode === "login" ? t("account.signedIn") : t("account.created"));
    } catch (err) {
      setError(err?.response?.data?.message || err.message || t("error"));
    } finally { setBusy(false); }
  };

  if (loading) return <main className="sboy-page-state">{t("account.loading")}</main>;
  return <main className="sboy-account-page" dir={isRTL ? "rtl" : "ltr"}>
    <section className="sboy-account-card">
      {user ? <>
        <span className="sboy-eyebrow">{t("account.eyebrow")}</span>
        <h1>{t("account.welcome")}</h1>
        <p>{user.name || user.fullName || user.email || t("account.signedIn")}</p>
        <div className="sboy-account-links"><Link to="/track-order">{t("account.track")}</Link><Link to="/favorites">{t("account.wishlist")}</Link></div>
        <button className="sboy-account-submit" onClick={async () => { try { await logout(); setMessage(t("account.signedOut")); } catch { setError(t("account.signOutError")); } }}>{t("account.signOut")}</button>
      </> : <>
        <span className="sboy-eyebrow">{t("account.join")}</span>
        <h1>{mode === "login" ? t("account.signInTitle") : t("account.createTitle")}</h1>
        <p>{t("account.description")}</p>
        <form onSubmit={handleSubmit}>
          {mode === "register" && <label>{t("account.fullName")}<input name="name" autoComplete="name" required /></label>}
          <label>{t("account.email")}<input name="email" type="email" autoComplete="email" required /></label>
          <label>{t("account.password")}<input name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength="6" required /></label>
          <button className="sboy-account-submit" disabled={busy}>{busy ? t("common.pleaseWait") : mode === "login" ? t("account.signIn") : t("account.register")}</button>
        </form>
        <button className="sboy-account-switch" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); setMessage(""); }}>
          {mode === "login" ? t("account.create") : t("account.login")}
        </button>
      </>}
      {error && <p className="sboy-form-error" role="alert">{error}</p>}
      {message && <p className="sboy-form-success" role="status">{message}</p>}
    </section>
  </main>;
}
