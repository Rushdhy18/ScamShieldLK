import { useState } from "react";
import { Eye, EyeOff, LoaderCircle, ShieldCheck, UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function RegisterPage({ copy }) {
  const auth = useAuth(); const [show, setShow] = useState(false); const [pending, setPending] = useState(false); const [error, setError] = useState("");
  async function submit(event) { event.preventDefault(); const form = new FormData(event.currentTarget); const password = form.get("password");
    if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) { setError(copy.requirements); return; }
    if (password !== form.get("confirm")) { setError(copy.mismatch); return; } setPending(true); setError("");
    try { await auth.register(form.get("name"), form.get("email"), password); location.hash = "home"; }
    catch (issue) { setError(issue.code === "EMAIL_EXISTS" ? copy.emailExists : issue.code === "VALIDATION_ERROR" ? copy.validationError :
      issue.code === "RATE_LIMIT_EXCEEDED" ? copy.rateLimited : issue.code === "NETWORK_ERROR" || issue.code === "REQUEST_TIMEOUT" ? copy.connectionError : copy.registerError); }
    finally { setPending(false); } }
  return <section className="auth-page"><form className="panel auth-card" onSubmit={submit}>
    <span className="auth-logo"><ShieldCheck size={28} aria-hidden="true" /></span><h1>{copy.registerHeading}</h1><p className="muted">{copy.registerIntro}</p>
    {error && <p className="auth-error" role="alert">{error}</p>}
    <label>{copy.name}<input name="name" required minLength="2" maxLength="80" autoComplete="name" /></label>
    <label>{copy.email}<input name="email" type="email" required autoComplete="email" /></label>
    <label>{copy.password}<span className="password-field"><input name="password" type={show ? "text" : "password"} required minLength="10" maxLength="128" autoComplete="new-password" />
      <button type="button" aria-label={show ? copy.hide : copy.show} onClick={() => setShow(!show)}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></span></label>
    <small className="muted">{copy.requirements}</small><label>{copy.confirm}<input name="confirm" type={show ? "text" : "password"} required autoComplete="new-password" /></label>
    <button className="button primary" disabled={pending}>{pending ? <LoaderCircle className="spinner" size={18} /> : <UserPlus size={18} />}{copy.create}</button>
    <p>{copy.hasAccount} <a href="#login">{copy.signIn}</a></p><a className="button quiet" href="#home">{copy.guest}</a>
  </form></section>;
}
