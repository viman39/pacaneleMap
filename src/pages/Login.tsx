import { useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { useSession } from "../auth/useSession";
import {
  AuthError,
  login,
  completeNewPassword,
  type PasswordChallenge,
} from "../auth/session";

export const Login = () => {
  const session = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [challenge, setChallenge] = useState<PasswordChallenge>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (session.status === "authenticated")
    return <Navigate to="/admin-panel" replace />;
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (challenge && password !== confirmation) {
      setError("Parolele nu coincid.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (challenge)
        await completeNewPassword(challenge, password, confirmation);
      else {
        const next = await login(email.trim(), password);
        if (next) {
          setChallenge(next);
          setPassword("");
        }
      }
    } catch (failure) {
      setError(
        failure instanceof AuthError
          ? authMessage(failure)
          : "Conexiunea a eșuat. Încearcă din nou."
      );
      if (challenge && failure instanceof AuthError && failure.status === 401) {
        setChallenge(undefined);
        setPassword("");
      }
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="admin-shell">
      <form className="admin-card admin-login" onSubmit={submit}>
        <h1>
          {challenge ? "Alege o parolă nouă" : "Autentificare administrator"}
        </h1>
        <p>
          {challenge
            ? "Înlocuiește parola temporară primită pentru cont."
            : "Acces pentru administratorii hărții."}
        </p>
        {!challenge && (
          <label>
            Email
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={busy}
            />
          </label>
        )}
        <label>
          {challenge ? "Parolă nouă" : "Parolă"}
          <input
            type="password"
            autoComplete={challenge ? "new-password" : "current-password"}
            required
            minLength={challenge ? 8 : undefined}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={busy}
          />
        </label>
        {challenge && (
          <label>
            Confirmă parola
            <input
              type="password"
              autoComplete="new-password"
              required
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              disabled={busy}
            />
          </label>
        )}
        {error && (
          <p role="alert" className="admin-error">
            {error}
          </p>
        )}
        <button
          className="admin-primary"
          disabled={busy || session.status === "loading"}
        >
          {busy
            ? "Se verifică…"
            : challenge
            ? "Salvează parola"
            : "Autentificare"}
        </button>
        {challenge && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setChallenge(undefined);
              setPassword("");
              setError("");
            }}
          >
            Reia autentificarea
          </button>
        )}
        {!challenge && (
          <Link to="/admin/forgot-password">Ai uitat parola?</Link>
        )}
        <Link to="/">Înapoi la hartă</Link>
      </form>
    </section>
  );
};
function authMessage(error: AuthError) {
  if (error.status === 401)
    return "Date incorecte sau sesiune expirată. Autentifică-te din nou.";
  if (error.status === 429)
    return "Prea multe încercări. Încearcă din nou mai târziu.";
  if (error.code === "INVALID_PASSWORD")
    return "Parola nu respectă cerințele contului.";
  if (error.code === "AUTH_CHALLENGE_UNSUPPORTED")
    return "Contul necesită o metodă de autentificare care nu este disponibilă încă.";
  if (error.code === "PASSWORD_RESET_REQUIRED")
    return "Trebuie să resetezi parola. Folosește linkul «Ai uitat parola?».";
  return error.message;
}
