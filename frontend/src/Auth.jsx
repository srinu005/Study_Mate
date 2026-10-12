import React, {useState} from "react";
import {Brain, CheckCircle2, ChevronLeft, Eye, EyeOff, Lock, Mail, Sparkles, User, UserPlus, LogIn} from "lucide-react";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validatePassword(pw) {
  if (pw.length < 8) return "Password must be at least 8 characters";
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return "Password must contain at least one letter and one number";
  return "";
}

function Brand() {
  return <div className="brand"><span className="brand-mark"><Sparkles size={18}/></span><span>Study<span>Mate</span></span></div>;
}

function AuthLayout({title, subtitle, children, footer, onBack}) {
  return (
    <div className="auth-page">
      <div className="auth-side">
        <Brand/>
        <div className="auth-side-copy">
          <h2>Learn smarter, one topic at a time.</h2>
          <ul>
            <li><CheckCircle2 size={18}/> Structured courses and study plans</li>
            <li><CheckCircle2 size={18}/> AI doubt solving grounded in your course</li>
            <li><CheckCircle2 size={18}/> Adaptive quizzes and progress insights</li>
          </ul>
        </div>
        <small>StudyMate • Personalized learning</small>
      </div>
      <div className="auth-main">
        <button className="back-btn" onClick={onBack}><ChevronLeft size={17}/> Back to home</button>
        <div className="auth-card">
          <div className="auth-mobile-brand"><Brand/></div>
          <h1>{title}</h1>
          <p className="auth-sub">{subtitle}</p>
          {children}
          <p className="auth-footer">{footer}</p>
        </div>
      </div>
    </div>
  );
}

function Field({id, label, icon: Icon, error, right, ...props}) {
  return (
    <div className={"field" + (error ? " has-error" : "")}>
      <label htmlFor={id}>{label}</label>
      <div className="field-box">
        <Icon size={17}/>
        <input id={id} aria-invalid={!!error} aria-describedby={error ? id + "-err" : undefined} {...props}/>
        {right}
      </div>
      {error && <small id={id + "-err"} className="field-error">{error}</small>}
    </div>
  );
}

function PasswordToggle({shown, onToggle}) {
  return (
    <button type="button" className="pw-toggle" onClick={onToggle} aria-label={shown ? "Hide password" : "Show password"}>
      {shown ? <EyeOff size={17}/> : <Eye size={17}/>}
    </button>
  );
}

export function LoginPage({onLogin, goRegister, onBack, notice}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!EMAIL_RE.test(email.trim())) errs.email = "Enter a valid email address";
    if (!password) errs.password = "Enter your password";
    setErrors(errs); setFormError("");
    if (Object.keys(errs).length) return;
    setBusy(true);
    try { await onLogin(email.trim(), password); }
    catch (err) { setFormError(err.message || "Could not sign in"); }
    finally { setBusy(false); }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to continue your learning." onBack={onBack}
      footer={<>New to StudyMate? <button className="link-btn" onClick={goRegister}>Create an account</button></>}>
      {notice && <div className="auth-notice" role="status">{notice}</div>}
      {formError && <div className="auth-error" role="alert">{formError}</div>}
      <form onSubmit={submit} noValidate>
        <Field id="login-email" label="Email" icon={Mail} type="email" autoComplete="email" placeholder="you@example.com"
          value={email} onChange={e => { setEmail(e.target.value); setErrors(x => ({...x, email: ""})); }} error={errors.email}/>
        <Field id="login-password" label="Password" icon={Lock} type={show ? "text" : "password"} autoComplete="current-password"
          placeholder="Your password" value={password} onChange={e => { setPassword(e.target.value); setErrors(x => ({...x, password: ""})); }} error={errors.password}
          right={<PasswordToggle shown={show} onToggle={() => setShow(!show)}/>}/>
        <button className="btn btn-primary btn-lg auth-submit" type="submit" disabled={busy}>
          <LogIn size={17}/> {busy ? "Signing in…" : "Log in"}
        </button>
      </form>
    </AuthLayout>
  );
}

export function RegisterPage({onRegister, goLogin, onBack}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const pwOk = {len: password.length >= 8, mix: /[A-Za-z]/.test(password) && /\d/.test(password)};

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (name.trim().length < 2) errs.name = "Enter your full name (at least 2 characters)";
    if (!EMAIL_RE.test(email.trim())) errs.email = "Enter a valid email address";
    const pwErr = validatePassword(password);
    if (pwErr) errs.password = pwErr;
    if (confirm !== password) errs.confirm = "Passwords do not match";
    setErrors(errs); setFormError("");
    if (Object.keys(errs).length) return;
    setBusy(true);
    try { await onRegister(name.trim(), email.trim(), password); }
    catch (err) { setFormError(err.message || "Could not create your account"); }
    finally { setBusy(false); }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Sign up free and start learning in minutes." onBack={onBack}
      footer={<>Already have an account? <button className="link-btn" onClick={goLogin}>Log in</button></>}>
      {formError && <div className="auth-error" role="alert">{formError}</div>}
      <form onSubmit={submit} noValidate>
        <Field id="reg-name" label="Full name" icon={User} type="text" autoComplete="name" placeholder="Your name"
          value={name} onChange={e => { setName(e.target.value); setErrors(x => ({...x, name: ""})); }} error={errors.name}/>
        <Field id="reg-email" label="Email" icon={Mail} type="email" autoComplete="email" placeholder="you@example.com"
          value={email} onChange={e => { setEmail(e.target.value); setErrors(x => ({...x, email: ""})); }} error={errors.email}/>
        <Field id="reg-password" label="Password" icon={Lock} type={show ? "text" : "password"} autoComplete="new-password"
          placeholder="Create a password" value={password} onChange={e => { setPassword(e.target.value); setErrors(x => ({...x, password: ""})); }} error={errors.password}
          right={<PasswordToggle shown={show} onToggle={() => setShow(!show)}/>}/>
        <ul className="pw-rules" aria-label="Password requirements">
          <li className={pwOk.len ? "ok" : ""}><CheckCircle2 size={13}/> At least 8 characters</li>
          <li className={pwOk.mix ? "ok" : ""}><CheckCircle2 size={13}/> A letter and a number</li>
        </ul>
        <Field id="reg-confirm" label="Confirm password" icon={Lock} type={show ? "text" : "password"} autoComplete="new-password"
          placeholder="Re-enter your password" value={confirm} onChange={e => { setConfirm(e.target.value); setErrors(x => ({...x, confirm: ""})); }} error={errors.confirm}/>
        <button className="btn btn-primary btn-lg auth-submit" type="submit" disabled={busy}>
          <UserPlus size={17}/> {busy ? "Creating account…" : "Create account"}
        </button>
      </form>
    </AuthLayout>
  );
}
