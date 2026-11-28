import { useState } from "react";
import { Eye, EyeOff, LoaderCircle, LogIn, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function LoginPage({ copy }) {
  const auth = useAuth(); const [show, setShow] = useState(false); const [pending, setPending] = useState(false); const [error, setError] = useState("");
  async function submit(event) { event.preventDefault(); setPending(true); setError(""); const form = new FormData(event.currentTarget);
    try { await auth.login(form.get("email"), form.get("password")); location.hash = "home"; }
    catch (issue) { setError(issue.code === "NETWORK_ERROR" || issue.code === "REQUEST_TIMEOUT" ? copy.connectionError : issue.code === "RATE_LIMIT_EXCEEDED" ? copy.rateLimited : copy.invalid); }
    finally { setPending(false); } }
  return <section className="auth-page"><form className="panel auth-card" onSubmit={submit}>
    <span className="auth-logo"><ShieldCheck size={28} aria-hidden="true" /></span><h1>{copy.welcome}</h1><p className="muted">{copy.loginIntro}</p>
    {error && <p className="auth-error" role="alert">{error}</p>}
    <label>{copy.email}<input name="email" type="email" required autoComplete="email" /></label>
    <label>{copy.password}<span className="password-field"><input name="password" type={show ? "text" : "password"} required autoComplete="current-password" />
      <button type="button" aria-label={show ? copy.hide : copy.show} onClick={() => setShow(!show)}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></span></label>
    <button className="button primary" disabled={pending}>{pending ? <LoaderCircle className="spinner" size={18} /> : <LogIn size={18} />}{copy.signIn}</button>
    <p>{copy.noAccount} <a href="#register">{copy.create}</a></p><a className="button quiet" href="#home">{copy.guest}</a>
  </form></section>;
}
