import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthError, forgotPassword, resetPassword } from "../auth/session";

const genericNotice =
  "Dacă există un cont eligibil pentru această adresă, vei primi un cod de recuperare. Verifică și folderul Spam.";
export function PasswordRecovery({ mode }: { mode: "forgot" | "reset" }) {
  const location = useLocation();
  const navigate = useNavigate();
  const initialEmail =
    typeof location.state?.email === "string" ? location.state.email : "";
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [notice, setNotice] = useState(
    initialEmail && mode === "reset" ? genericNotice : ""
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [retryAt, setRetryAt] = useState(
    initialEmail && mode === "reset" ? Date.now() + 60000 : 0
  );
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!retryAt) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [retryAt]);
  const remaining = Math.max(0, Math.ceil((retryAt - now) / 1000));

  function validEmail() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrors({ email: "Introdu o adresă de email validă." });
      return false;
    }
    return true;
  }
  function showError(error: unknown) {
    if (!(error instanceof AuthError)) {
      setMessage(
        "Conexiunea a eșuat. Datele introduse au fost păstrate. Încearcă din nou."
      );
      return;
    }
    if (error.status === 429) {
      setMessage("Prea multe încercări. Așteaptă înainte să încerci din nou.");
      setRetryAt(Date.now() + 60000);
      return;
    }
    if (error.code === "INVALID_RESET_CODE") {
      setErrors({
        code: "Codul nu este valid. Verifică adresa de email și codul primit.",
      });
      return;
    }
    if (error.code === "RESET_CODE_EXPIRED") {
      setErrors({ code: "Codul a expirat. Solicită un cod nou." });
      return;
    }
    if (error.code === "INVALID_PASSWORD") {
      setErrors({
        password:
          "Parola nu respectă politica de securitate sau a fost folosită anterior. Alege o parolă diferită.",
      });
      return;
    }
    if (error.code === "CODE_DELIVERY_FAILED") {
      setMessage(
        "Serviciul de trimitere a codurilor este temporar indisponibil. Încearcă din nou mai târziu."
      );
      return;
    }
    setMessage(
      "Cererea nu a putut fi finalizată. Verifică datele și încearcă din nou."
    );
  }
  async function sendCode(resend = false) {
    if (busy || (resend && remaining > 0) || !validEmail()) return;
    setBusy(true);
    setErrors({});
    setMessage("");
    setNotice("");
    try {
      await forgotPassword(email.trim());
      if (mode === "forgot")
        navigate("/admin/reset-password", { state: { email: email.trim() } });
      else {
        setNotice(genericNotice);
        setCode("");
        setRetryAt(Date.now() + 60000);
      }
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (mode === "forgot") {
      await sendCode();
      return;
    }
    if (!validEmail()) return;
    const problems: Record<string, string> = {};
    if (!code.trim()) problems.code = "Introdu codul primit.";
    if (password.length < 8 || password.length > 256)
      problems.password = "Folosește între 8 și 256 de caractere.";
    if (password !== confirmation)
      problems.confirmation = "Parolele nu coincid.";
    setErrors(problems);
    setMessage("");
    if (Object.keys(problems).length) return;
    setBusy(true);
    try {
      await resetPassword(email.trim(), code.trim(), password, confirmation);
      setCode("");
      setPassword("");
      setConfirmation("");
      setNotice("");
      setDone(true);
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="admin-shell">
      <form className="admin-card admin-login" onSubmit={submit} noValidate>
        <h1>
          {done
            ? "Parola a fost resetată"
            : mode === "forgot"
            ? "Ai uitat parola?"
            : "Resetează parola"}
        </h1>
        {done ? (
          <>
            <p role="status">Te poți autentifica folosind parola nouă.</p>
            <Link to="/admin/login">Înapoi la autentificare</Link>
          </>
        ) : (
          <>
            <p>
              {mode === "forgot"
                ? "Introdu emailul contului administrativ pentru a solicita un cod de recuperare."
                : "Introdu codul de recuperare și alege o parolă nouă."}
            </p>
            {notice && <p role="status">{notice}</p>}
            <label htmlFor="recovery-email">
              Email
              <input
                id="recovery-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={busy}
                aria-invalid={!!errors.email}
                aria-describedby={
                  errors.email ? "recovery-email-error" : undefined
                }
              />
              {errors.email && (
                <span
                  id="recovery-email-error"
                  className="admin-error"
                  role="alert"
                >
                  {errors.email}
                </span>
              )}
            </label>
            {mode === "reset" && (
              <>
                <label htmlFor="recovery-code">
                  Cod de recuperare
                  <input
                    id="recovery-code"
                    autoComplete="one-time-code"
                    value={code}
                    onChange={(event) => setCode(event.target.value)}
                    disabled={busy}
                    aria-invalid={!!errors.code}
                  />
                  {errors.code && (
                    <span className="admin-error" role="alert">
                      {errors.code}
                    </span>
                  )}
                </label>
                <label htmlFor="recovery-password">
                  Parolă nouă
                  <input
                    id="recovery-password"
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    disabled={busy}
                    aria-invalid={!!errors.password}
                  />
                  {errors.password && (
                    <span className="admin-error" role="alert">
                      {errors.password}
                    </span>
                  )}
                </label>
                <label htmlFor="recovery-confirmation">
                  Confirmă parola
                  <input
                    id="recovery-confirmation"
                    type="password"
                    autoComplete="new-password"
                    value={confirmation}
                    onChange={(event) => setConfirmation(event.target.value)}
                    disabled={busy}
                    aria-invalid={!!errors.confirmation}
                  />
                  {errors.confirmation && (
                    <span className="admin-error" role="alert">
                      {errors.confirmation}
                    </span>
                  )}
                </label>
              </>
            )}
            {message && (
              <p role="alert" className="admin-error">
                {message}
              </p>
            )}
            <button
              className="admin-primary"
              disabled={busy || (mode === "forgot" && remaining > 0)}
            >
              {busy
                ? "Se procesează…"
                : mode === "forgot"
                ? "Trimite codul"
                : "Resetează parola"}
            </button>
            {mode === "reset" && (
              <button
                type="button"
                disabled={busy || remaining > 0}
                onClick={() => void sendCode(true)}
              >
                {remaining > 0
                  ? "Solicită un cod nou în " + remaining + " s"
                  : "Trimite un cod nou"}
              </button>
            )}
            {mode === "forgot" && (
              <Link to="/admin/reset-password">Am deja un cod</Link>
            )}
            <Link to="/admin/login">Înapoi la autentificare</Link>
          </>
        )}
      </form>
    </section>
  );
}
