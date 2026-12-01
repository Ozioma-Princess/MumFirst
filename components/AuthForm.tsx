"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authErrorMessage, useAuth } from "@/lib/auth-context";
import { CheckIcon, EyeIcon, EyeOffIcon, GoogleIcon } from "./Icons";
import { Logo } from "./Logo";

type Mode = "login" | "signup";

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const { user, loading, configured, signInEmail, signUpEmail, signInGoogle, resetPassword } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState<"email" | "google" | "reset" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; email?: string; password?: string }>({});

  useEffect(() => {
    if (!loading && user) router.replace("/app");
  }, [loading, user, router]);

  function validate(forReset = false): boolean {
    const fe: typeof fieldErrors = {};
    if (mode === "signup" && !forReset && name.trim().length < 2) fe.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) fe.email = "Enter a valid email address.";
    if (!forReset && password.length < 6) fe.password = "Use at least 6 characters.";
    setFieldErrors(fe);
    return Object.keys(fe).length === 0;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (!validate()) return;
    setBusy("email");
    try {
      if (mode === "signup") await signUpEmail(name.trim(), email.trim(), password);
      else await signInEmail(email.trim(), password);
      router.replace("/app");
    } catch (err) {
      setError(authErrorMessage(err));
      setBusy(null);
    }
  }

  async function onGoogle() {
    setError(null);
    setInfo(null);
    setBusy("google");
    try {
      await signInGoogle();
      router.replace("/app");
    } catch (err) {
      setError(authErrorMessage(err));
      setBusy(null);
    }
  }

  async function onReset() {
    setError(null);
    setInfo(null);
    if (!validate(true)) return;
    setBusy("reset");
    try {
      await resetPassword(email.trim());
      setInfo("If an account exists for that email, a reset link is on its way.");
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  const isSignup = mode === "signup";

  return (
    <main className="au-wrap">
      <section className="au-art" aria-hidden="true">
        <Logo light />
        <div>
          <h2>
            Your First Baby. <span>Your First Guide.</span>
          </h2>
          <p>Trusted guidance, daily tracking and a fast path to help — from pregnancy to your baby’s first birthday.</p>
          <ul className="au-points">
            <li>
              <CheckIcon width={20} height={20} /> Emergency check with MamaSOS
            </li>
            <li>
              <CheckIcon width={20} height={20} /> Answers from approved health sources
            </li>
            <li>
              <CheckIcon width={20} height={20} /> English and Nigerian Pidgin
            </li>
            <li>
              <CheckIcon width={20} height={20} /> Private by default
            </li>
          </ul>
        </div>
        <p style={{ fontSize: "0.9rem", margin: 0 }}>MamaFirst never replaces your doctor, nurse or hospital.</p>
      </section>

      <section className="au-form">
        <div className="au-card">
          <div className="au-mobile-logo">
            <Logo />
          </div>
          <h1>{isSignup ? "Create your account" : "Welcome back"}</h1>
          <p className="a-sub">
            {isSignup ? "It’s free. Start in under two minutes." : "Sign in to continue to MamaFirst."}
          </p>

          {!configured ? (
            <p className="form-error" role="alert">
              Firebase isn’t configured. Add your keys to <code>.env.local</code> and restart the server.
            </p>
          ) : null}

          <button
            type="button"
            className="btn btn-google btn-block"
            onClick={onGoogle}
            disabled={busy !== null}
            aria-busy={busy === "google"}
          >
            <GoogleIcon /> {busy === "google" ? "Opening Google…" : "Continue with Google"}
          </button>

          <div className="or">or use your email</div>

          <form onSubmit={onSubmit} noValidate>
            {isSignup ? (
              <div className="field">
                <label htmlFor="name">Your name</label>
                <input
                  id="name"
                  className="input"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={fieldErrors.name ? "name-err" : undefined}
                />
                {fieldErrors.name ? (
                  <span id="name-err" className="field-error">
                    {fieldErrors.name}
                  </span>
                ) : null}
              </div>
            ) : null}

            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                className="input"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "email-err" : undefined}
              />
              {fieldErrors.email ? (
                <span id="email-err" className="field-error">
                  {fieldErrors.email}
                </span>
              ) : null}
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <div className="input-wrap">
                <input
                  id="password"
                  className="input"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? "pw-err" : isSignup ? "pw-hint" : undefined}
                />
                <button
                  type="button"
                  className="pw-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOffIcon width={20} height={20} /> : <EyeIcon width={20} height={20} />}
                </button>
              </div>
              {fieldErrors.password ? (
                <span id="pw-err" className="field-error">
                  {fieldErrors.password}
                </span>
              ) : isSignup ? (
                <span id="pw-hint" className="hint">
                  At least 6 characters.
                </span>
              ) : null}
            </div>

            {error ? (
              <p className="form-error" role="alert" style={{ marginTop: 14 }}>
                {error}
              </p>
            ) : null}
            {info ? (
              <p className="form-ok" role="status" style={{ marginTop: 14 }}>
                {info}
              </p>
            ) : null}

            <button
              type="submit"
              className="btn btn-primary btn-block"
              style={{ marginTop: 18 }}
              disabled={busy !== null}
              aria-busy={busy === "email"}
            >
              {busy === "email" ? (isSignup ? "Creating account…" : "Signing in…") : isSignup ? "Create account" : "Sign in"}
            </button>
          </form>

          {!isSignup ? (
            <p className="a-small a-muted" style={{ marginTop: 14 }}>
              <button type="button" className="linkbtn" onClick={onReset} disabled={busy !== null}>
                {busy === "reset" ? "Sending…" : "Forgot your password?"}
              </button>
            </p>
          ) : null}

          <p className="a-small a-muted" style={{ marginTop: 22 }}>
            {isSignup ? (
              <>
                Already have an account?{" "}
                <a className="linkbtn" href="/login">
                  Sign in
                </a>
              </>
            ) : (
              <>
                New to MamaFirst?{" "}
                <a className="linkbtn" href="/signup">
                  Create an account
                </a>
              </>
            )}
          </p>
          <p className="a-small a-muted" style={{ marginTop: 10 }}>
            <a className="linkbtn" href="/">
              ← Back to home
            </a>
          </p>
        </div>
      </section>
    </main>
  );
}
