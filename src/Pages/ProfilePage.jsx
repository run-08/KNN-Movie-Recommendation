import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

function getInitials(user) {
  const source = (user?.name || user?.email || "K").trim();
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  return ((parts[0]?.[0] || "K") + (parts[1]?.[0] || "")).toUpperCase();
}

export default function ProfilePage({ user, onLogout, onBack }) {
  const navigate = useNavigate();
  const [cinemaMode, setCinemaMode] = useState(true);
  const [autoPlay, setAutoPlay] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const handleCopyEmail = () => {
    if (user?.email) {
      navigator.clipboard.writeText(user.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section className="knn-p-shell" aria-label="User Profile">
      {/* Background Animated Gradient Lights */}
      <div className="knn-p-orb knn-p-orb-1" />
      <div className="knn-p-orb knn-p-orb-2" />
      <div className="knn-p-orb knn-p-orb-3" />

      <div className="knn-p-container">
        {/* Navigation / Header */}
        <header className="knn-p-nav-header">
          <button type="button" className="knn-p-back-btn" onClick={onBack}>
            <span className="knn-p-back-icon">←</span>
            <span>Back to Cinema</span>
          </button>
          <div className="knn-p-title-group">
            <span className="knn-p-eyebrow-tag">ACCOUNT DASHBOARD</span>
            <h1 className="knn-p-shimmer-title">Member Profile</h1>
          </div>
        </header>

        {/* Top Hero Banner */}
        <div className="knn-p-hero-banner">
          <div className="knn-p-avatar-wrapper">
            <div className="knn-p-avatar-halo" />
            <div className="knn-p-avatar-core">
              <span>{getInitials(user)}</span>
            </div>
            <div className="knn-p-avatar-badge" title="Verified Cinephile">
              ✓
            </div>
          </div>

          <div className="knn-p-hero-meta">
            <div className="knn-p-name-row">
              <h2>{user.name || "KNN Movie Fan"}</h2>
            </div>
            <p className="knn-p-email-text">{user.email}</p>
          </div>

          <div className="knn-p-hero-actions">
            <button
              type="button"
              className="knn-p-btn-primary"
              onClick={() => navigate("/history")}
            >
              <span className="knn-p-btn-icon">🎬</span>
              <span>Watch History</span>
              <span className="knn-p-btn-arrow">→</span>
            </button>
            <button
              type="button"
              className="knn-p-btn-logout"
              onClick={onLogout}
            >
              <span>Sign Out</span>
            </button>
          </div>
        </div>

          {/* Quick Stats Grid */}
        <div className="knn-p-stats-grid">
          <div className="knn-p-stat-card" style={{ "--delay": "0.1s" }}>
            <div className="knn-p-stat-icon">🎬</div>
            <div className="knn-p-stat-data">
              <span className="knn-p-stat-num">My Library</span>
              <span className="knn-p-stat-lbl">Personalized space</span>
            </div>
          </div>
          <div className="knn-p-stat-card" style={{ "--delay": "0.2s" }}>
            <div className="knn-p-stat-icon">🕒</div>
            <div className="knn-p-stat-data">
              <span className="knn-p-stat-num">History</span>
              <span className="knn-p-stat-lbl">Tracked activity</span>
            </div>
          </div>
          <div className="knn-p-stat-card" style={{ "--delay": "0.3s" }}>
            <div className="knn-p-stat-icon">⚙️</div>
            <div className="knn-p-stat-data">
              <span className="knn-p-stat-num">Settings</span>
              <span className="knn-p-stat-lbl">Preferences</span>
            </div>
          </div>
        </div>

        {/* Detailed Info Cards Grid */}
        <div className="knn-p-details-grid">
          {/* Personal Info Box */}
          <div className="knn-p-card-box" style={{ "--delay": "0.4s" }}>
            <div className="knn-p-box-header">
              <h3>Personal Account</h3>
              <span className="knn-p-box-tag">User Credentials</span>
            </div>
            <div className="knn-p-box-content">
              <div className="knn-p-detail-item">
                <div className="knn-p-detail-label">Full Name</div>
                <div className="knn-p-detail-val">{user.name || "KNN Viewer"}</div>
              </div>

              <div className="knn-p-detail-item">
                <div className="knn-p-detail-label">Email Address</div>
                <div className="knn-p-detail-val-row">
                  <span className="knn-p-detail-val">{user.email}</span>
                  <button
                    type="button"
                    className="knn-p-copy-btn"
                    onClick={handleCopyEmail}
                  >
                    {copied ? "Copied!" : "Copy"}
                  </button>
                </div>
              </div>

              <div className="knn-p-detail-item">
                <div className="knn-p-detail-label">Account Security</div>
                <div className="knn-p-detail-val-row">
                  <span className="knn-p-detail-val">••••••••••••</span>
                </div>
              </div>
            </div>
          </div>

          {/* Preferences Box */}
          <div className="knn-p-card-box" style={{ "--delay": "0.5s" }}>
            <div className="knn-p-box-header">
              <h3>Player Preferences</h3>
              <span className="knn-p-box-tag">Custom Experience</span>
            </div>
            <div className="knn-p-box-content">
              <div className="knn-p-toggle-item">
                <div className="knn-p-toggle-info">
                  <span className="knn-p-toggle-title">Cinema Atmosphere Mode</span>
                  <span className="knn-p-toggle-desc">Dynamic ambient light effects around player</span>
                </div>
                <button
                  type="button"
                  className={`knn-p-switch ${cinemaMode ? "is-on" : ""}`}
                  onClick={() => setCinemaMode(!cinemaMode)}
                  aria-label="Toggle Cinema Atmosphere"
                >
                  <span className="knn-p-switch-handle" />
                </button>
              </div>

              <div className="knn-p-toggle-item">
                <div className="knn-p-toggle-info">
                  <span className="knn-p-toggle-title">Auto Trailer Preview</span>
                  <span className="knn-p-toggle-desc">Instantly load YouTube previews on movie click</span>
                </div>
                <button
                  type="button"
                  className={`knn-p-switch ${autoPlay ? "is-on" : ""}`}
                  onClick={() => setAutoPlay(!autoPlay)}
                  aria-label="Toggle Auto Trailer Preview"
                >
                  <span className="knn-p-switch-handle" />
                </button>
              </div>

              <div className="knn-p-toggle-item">
                <div className="knn-p-toggle-info">
                  <span className="knn-p-toggle-title">KNN Recommendation Engine</span>
                  <span className="knn-p-toggle-desc">Smart content matching based on history</span>
                </div>
                <span className="knn-p-active-badge">ALWAYS ACTIVE</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

