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

const COPY = {
  login: {
    headline: "Pick up where you left off.",
    points: [
      "Every movie you open is saved to your account",
      "Your history follows you to any device",
      "Picks are matched to what you actually watch",
    ],
    title: "Sign in",
    lead: "Welcome back. Enter your details to continue.",
  },
  register: {
    headline: "Keep a log of every Tamil film you watch.",
    points: [
      "Create an account in under a minute",
      "Open a movie and it is logged for you",
      "Recommendations sharpen as your history grows",
    ],
    title: "Create your account",
    lead: "Free to join. No card needed.",
  },
};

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

  const copy = COPY[mode];

  function switchMode(nextMode) {
    setMode(nextMode);
    setBannerError("");
    setBannerSuccess("");
    setFieldErrors({});
  }

  function clearFieldError(field) {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setBannerError("");
    setBannerSuccess("");
    setFieldErrors({});

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();

    const clientErrors = {};
    if (mode === "register" && !trimmedName) clientErrors.name = "Name is required";
    if (!trimmedEmail) clientErrors.email = "Email is required";
    if (!password) clientErrors.password = "Password is required";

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
        setBannerSuccess("Account created. Taking you to your feed...");
        onAuthSuccess?.(session);
      } else {
        const loggedIn = await loginUser({ email: trimmedEmail, password });

        const session = {
          id: loggedIn?.id ?? null,
          name: loggedIn?.name || trimmedEmail.split("@")[0],
          email: loggedIn?.email || trimmedEmail,
          token: loggedIn?.token || null,
        };
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        setBannerSuccess("Welcome back. Loading recommendations...");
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
    <section className="knn-a" aria-label="Authentication">
      <div className="knn-a-frame">
        <aside className="knn-a-panel">
          {onBack && (
            <button type="button" className="knn-auth-back" onClick={onBack}>
              ← Back to movies
            </button>
          )}

          <div className="knn-a-pitch" key={mode}>
            <p className="knn-a-eyebrow">KNN Tamil Cinema</p>
            <p className="knn-a-headline">{copy.headline}</p>
            <ul className="knn-a-points">
              {copy.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        </aside>

        <div className="knn-a-side">
          <div className="knn-auth-tabs" role="tablist" aria-label="Account">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              className={`knn-auth-tab ${mode === "login" ? "is-active" : ""}`}
              onClick={() => switchMode("login")}
            >
              Sign in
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

          <header className="knn-a-title">
            <h1>{copy.title}</h1>
            <p>{copy.lead}</p>
          </header>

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

          <form className="knn-a-form" onSubmit={handleSubmit} noValidate>
            {mode === "register" && (
              <div className="knn-a-field">
                <label htmlFor="knn-name">Full name</label>
                <input
                  id="knn-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearFieldError("name");
                  }}
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={fieldErrors.name ? "knn-name-err" : undefined}
                />
                {fieldErrors.name && (
                  <span id="knn-name-err" className="knn-a-error">
                    {fieldErrors.name}
                  </span>
                )}
              </div>
            )}

            <div className="knn-a-field">
              <label htmlFor="knn-email">Email</label>
              <input
                id="knn-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearFieldError("email");
                }}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "knn-email-err" : undefined}
              />
              {fieldErrors.email && (
                <span id="knn-email-err" className="knn-a-error">
                  {fieldErrors.email}
                </span>
              )}
            </div>

            <div className="knn-a-field">
              <label htmlFor="knn-password">Password</label>
              <div className="knn-a-pw">
                <input
                  id="knn-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  placeholder={mode === "login" ? "Your password" : "At least 8 characters"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFieldError("password");
                  }}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? "knn-password-err" : undefined}
                />
                <button
                  type="button"
                  className="knn-a-pw-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {fieldErrors.password && (
                <span id="knn-password-err" className="knn-a-error">
                  {fieldErrors.password}
                </span>
              )}
            </div>

            <button type="submit" className="knn-auth-submit knn-a-submit" disabled={submitting}>
              {submitting
                ? mode === "login"
                  ? "Signing in..."
                  : "Creating account..."
                : mode === "login"
                ? "Sign in"
                : "Create account"}
            </button>
          </form>

          <p className="knn-a-switch">
            {mode === "login" ? (
              <>
                New here?{" "}
                <button type="button" onClick={() => switchMode("register")}>
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already registered?{" "}
                <button type="button" onClick={() => switchMode("login")}>
                  Sign in
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
