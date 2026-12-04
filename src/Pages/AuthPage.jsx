import { useState } from "react";
import { loginUser, registerUser } from "../services/authService";

const SESSION_KEY = "knn_user_session_v1";

export function getSavedUserSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function AuthPage({ initialMode = "login", onAuthSuccess, onBack }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [bannerError, setBannerError] = useState("");
  const [bannerSuccess, setBannerSuccess] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  function switchMode(nextMode) {
    setMode(nextMode);
    setBannerError("");
    setBannerSuccess("");
    setFieldErrors({});
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setBannerError("");
    setBannerSuccess("");
    setFieldErrors({});

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();

    const clientErrors = {};
    if (mode === "register" && !trimmedName) {
      clientErrors.name = "Name is required";
    }
    if (!trimmedEmail) {
      clientErrors.email = "Email is required";
    }
    if (!password) {
      clientErrors.password = "Password is required";
    }

    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setBannerError(
        mode === "login"
          ? "Please enter your email and password."
          : "Please complete all required fields."
      );
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "register") {
        const created = await registerUser({
          name: trimmedName,
          email: trimmedEmail,
          password,
        });

        const session = {
          id: created?.id ?? null,
          name: created?.name || trimmedName,
          email: created?.email || trimmedEmail,
          token: created?.token || null,
        };
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        setBannerSuccess("Account created! Redirecting to your KNN feed...");
        onAuthSuccess?.(session);
      } else {
        const loggedIn = await loginUser({
          email: trimmedEmail,
          password,
        });

        const session = {
          id: loggedIn?.id ?? null,
          name: loggedIn?.name || trimmedEmail.split("@")[0],
          email: loggedIn?.email || trimmedEmail,
          token: loggedIn?.token || null,
        };
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        setBannerSuccess("Welcome back! Loading recommendations...");
        onAuthSuccess?.(session);
      }
    } catch (err) {
      if (err.fieldErrors && typeof err.fieldErrors === "object") {
        setFieldErrors(err.fieldErrors);
      }
      if (err.status === 409) {
        setBannerError(err.message || "An account with this email already exists.");
      } else if (err.status === 401) {
        setBannerError(err.message || "Missing or invalid credentials.");
      } else {
        setBannerError(err.message || "Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="knn-auth-shell" aria-label="Authentication">
      <div className="knn-auth-glow" />

      <div className="knn-auth-card">
        <div className="knn-auth-top">
          {onBack && (
            <button type="button" className="knn-auth-back" onClick={onBack}>
              ← Back to Movies
            </button>
          )}
          <span className="knn-auth-badge">KNN TAMIL CINEMA</span>
        </div>

        <div className="knn-auth-header">
          <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
          <p>
            {mode === "login"
              ? "Sign in to sync your watch history and get K-Nearest Neighbors Tamil movie picks."
              : "Join to save your preferences, track watched films, and unlock tailored recommendations."}
          </p>
        </div>

        <div className="knn-auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            className={`knn-auth-tab ${mode === "login" ? "is-active" : ""}`}
            onClick={() => switchMode("login")}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "register"}
            className={`knn-auth-tab ${mode === "register" ? "is-active" : ""}`}
            onClick={() => switchMode("register")}
          >
            Register
          </button>
        </div>

        {bannerError && (
          <div className="knn-auth-alert knn-auth-alert--error" role="alert">
            {bannerError}
          </div>
        )}

        {bannerSuccess && (
          <div className="knn-auth-alert knn-auth-alert--success" role="status">
            {bannerSuccess}
          </div>
        )}

        <form className="knn-auth-form" onSubmit={handleSubmit} noValidate>
          {mode === "register" && (
            <div className="knn-field">
              <label htmlFor="knn-name">Full Name</label>
              <input
                id="knn-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="e.g. Arun Thangavel"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) {
                    setFieldErrors((prev) => ({ ...prev, name: "" }));
                  }
                }}
                className={fieldErrors.name ? "has-error" : ""}
              />
              {fieldErrors.name && (
                <span className="knn-field-error">{fieldErrors.name}</span>
              )}
            </div>
          )}

          <div className="knn-field">
            <label htmlFor="knn-email">Email Address</label>
            <input
              id="knn-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: "" }));
                }
              }}
              className={fieldErrors.email ? "has-error" : ""}
            />
            {fieldErrors.email && (
              <span className="knn-field-error">{fieldErrors.email}</span>
            )}
          </div>

          <div className="knn-field">
            <div className="knn-label-row">
              <label htmlFor="knn-password">Password</label>
              <button
                type="button"
                className="knn-toggle-pw"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <input
              id="knn-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              placeholder={
                mode === "login" ? "Enter your password" : "At least 8 characters"
              }
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: "" }));
                }
              }}
              className={fieldErrors.password ? "has-error" : ""}
            />
            {fieldErrors.password && (
              <span className="knn-field-error">{fieldErrors.password}</span>
            )}
          </div>

          <button
            type="submit"
            className="knn-auth-submit"
            disabled={submitting}
          >
            {submitting
              ? mode === "login"
                ? "Signing in..."
                : "Creating account..."
              : mode === "login"
              ? "Sign In"
              : "Create Account"}
          </button>
        </form>

        <footer className="knn-auth-footer">
          {mode === "login" ? (
            <>
              New to KNN?{" "}
              <button type="button" onClick={() => switchMode("register")}>
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button type="button" onClick={() => switchMode("login")}>
                Sign in
              </button>
            </>
          )}
        </footer>
      </div>
    </section>
  );
}