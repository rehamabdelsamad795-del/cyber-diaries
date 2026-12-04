
"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  ShieldCheck,
  Home,
  Globe2,
} from "lucide-react";
import { apiRequest, getCsrfToken } from "@/lib/api";

type Mode = "register" | "login";

export function AuthForm({ mode }: { mode: Mode }) {
  const isRegister = mode === "register";

  const [csrf, setCsrf] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [accepted, setAccepted] = useState(false);

  // Password security requirements
  const passwordRules = [
    {
      label: "12–128 characters",
      test: (value: string) =>
        value.length >= 12 && value.length <= 128,
    },
    {
      label: "One uppercase letter (A-Z)",
      test: (value: string) => /[A-Z]/.test(value),
    },
    {
      label: "One lowercase letter (a-z)",
      test: (value: string) => /[a-z]/.test(value),
    },
    {
      label: "One number (0-9)",
      test: (value: string) => /[0-9]/.test(value),
    },
    {
      label: "One symbol (!@#$...)",
      test: (value: string) => /[^A-Za-z0-9\s]/.test(value),
    },
  ];

  const isPasswordValid = passwordRules.every((rule) =>
    rule.test(password)
  );

  // Get CSRF token when the form loads
  useEffect(() => {
    getCsrfToken()
      .then(setCsrf)
      .catch((e) => setError(e.message));
  }, []);

  // Submit registration or login
  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!csrf) {
      return setError(
        "Secure form is not ready. Refresh the page."
      );
    }

    if (isRegister && !isPasswordValid) {
      return setError(
        "Password does not meet the security requirements."
      );
    }

    if (isRegister && password !== confirm) {
      return setError("Passwords do not match.");
    }

    if (isRegister && !accepted) {
      return setError(
        "Please accept the Terms and Privacy Policy."
      );
    }

    setBusy(true);

    try {
      await apiRequest(
        isRegister ? "/auth/register" : "/auth/login",
        isRegister
          ? { fullName, email, password }
          : { email, password },
        csrf
      );

      window.location.assign("/dashboard");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Something went wrong."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className={`auth-layout ${isRegister ? "register-layout" : "login-layout"}`}>
      <div className="auth-left">
        <Link href="/" className="brand">
          <span className="brand-mark">
            <ShieldCheck size={24} />
          </span>
          <span>
            CYBER <b>DIARIES</b>
          </span>
        </Link>

        <div className="auth-illustration">
          <img
            src="/images/cyber-diaries-logo.jpeg"
            alt="Cyber Diaries"
            className="auth-logo-image"
          />

          <div className="shield-orbit">
            <ShieldCheck size={54} />
          </div>

          <div className="mascot-stage">
            <div className="stage-ring" />
            <img
              src="/images/Character_Logo.jpeg"
              alt="Cyber Diaries characters"
              className="auth-characters-image"
            />
          </div>

          <h2>
            {isRegister ? (
              <>
                Create Your <span>Account</span>
              </>
            ) : (
              <>
                Welcome <span>Back</span>
              </>
            )}
          </h2>

          <p>
            {isRegister
              ? "Join Cyber Diaries and start your learning journey."
              : "Continue your cybersecurity learning journey."}
          </p>
        </div>

        <div className="auth-benefits">
          <span>
            <ShieldCheck /> Learn safely
          </span>
          <span>🏆 Solve challenges</span>
          <span>⭐ Track progress</span>
        </div>
      </div>

      <section className="auth-right">
        <div className="auth-nav">
          <Link className="nav-home" href="/"><Home size={18} /> Home</Link>
          <a href="/#about">About</a>
          <a href="/#how-it-works">How It Works</a>
          <span className="language-pill"><Globe2 size={18} /> EN <span aria-hidden="true">⌄</span></span>
        </div>

        <div className="auth-card">
          <div className="card-lock">
            <LockKeyhole size={40} />
          </div>

          {!isRegister && (
            <div className="eyebrow">
              <span className="pulse-dot" />
              YOUR SECURE LEARNING SPACE
            </div>
          )}

          <h1>{isRegister ? "Register" : "Login"}</h1>

          <p className="auth-subtitle">
            {isRegister
              ? "Create your account to unlock amazing features"
              : "Sign in to continue where you left off"}
          </p>

          <div className="title-underline" />

          <form onSubmit={submit}>
            {isRegister && (
              <label className="field">
                <UserRound />
                <input
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full Name"
                  minLength={2}
                  maxLength={80}
                  required
                />
              </label>
            )}

            <label className="field">
              <Mail />
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                maxLength={254}
                required
              />
            </label>

            <label className="field">
              <LockKeyhole />
              <input
                type={showPassword ? "text" : "password"}
                autoComplete={
                  isRegister ? "new-password" : "current-password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                minLength={isRegister ? 12 : undefined}
                maxLength={128}
                required
              />

              <button
                className="field-action"
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            </label>

            {isRegister && (
              <div className="password-rules">
                <p>Password must contain:</p>

                {passwordRules.map((rule, index) => {
                  const passed = rule.test(password);

                  return (
                    <div
                      key={index}
                      className={
                        passed ? "rule-valid" : "rule-invalid"
                      }
                    >
                      <span>{passed ? "✓" : "○"}</span>
                      {rule.label}
                    </div>
                  );
                })}
              </div>
            )}

            {isRegister && (
              <label className="field">
                <LockKeyhole />
                <input
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Confirm Password"
                  minLength={12}
                  maxLength={128}
                  required
                />

                <button
                  className="field-action"
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  aria-label="Toggle confirmation visibility"
                >
                  {showConfirm ? <EyeOff /> : <Eye />}
                </button>
              </label>
            )}

            {isRegister && (
              <label className="terms">
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={(e) => setAccepted(e.target.checked)}
                />
                <span>
                  I agree to the{" "}
                  <a href="/terms">Terms &amp; Conditions</a> and{" "}
                  <a href="/privacy">Privacy Policy</a>.
                </span>
              </label>
            )}

            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}

            <button
              className="btn btn-primary submit-btn"
              disabled={busy || !csrf}
            >
              {busy
                ? "Please wait..."
                : isRegister
                  ? "Register"
                  : "Login"}
              <ArrowRight />
            </button>
          </form>

          <p className="switch-auth">
            {isRegister
              ? "Already have an account?"
              : "Don't have an account?"}{" "}
            <Link href={isRegister ? "/login" : "/register"}>
              {isRegister ? "Login" : "Register"}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

