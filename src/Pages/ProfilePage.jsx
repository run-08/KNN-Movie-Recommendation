import { Navigate, useNavigate } from "react-router-dom";

function getInitials(user) {
  const source = (user?.name || user?.email || "K").trim();
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  return ((parts[0]?.[0] || "K") + (parts[1]?.[0] || "")).toUpperCase();
}

export default function ProfilePage({ user, onLogout, onBack }) {
  const navigate = useNavigate();

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const rows = [
    { label: "Name", value: user.name || "—" },
    { label: "Email", value: user.email || "—" },
    { label: "Password", value: "••••••••••••" },
  ];

  return (
    <section className="knn-auth-shell" aria-label="User Profile">
      <div className="knn-auth-glow" />

      <div className="knn-auth-card knn-profile-card">
        <div className="knn-auth-top">
          <button type="button" className="knn-auth-back" onClick={onBack}>
            ← Back to Movies
          </button>
          <span className="knn-auth-badge">MEMBER PROFILE</span>
        </div>

        <div className="knn-profile-hero">
          <div className="knn-avatar" aria-hidden="true">
            <span>{getInitials(user)}</span>
          </div>
          <h1>{user.name || "KNN Viewer"}</h1>
          <p className="knn-profile-email">{user.email}</p>
          <span className="knn-status">
            <i /> Active session
          </span>
        </div>

        <div className="knn-profile-list">
          {rows.map((row, i) => (
            <div className="knn-profile-row" key={row.label} style={{ "--i": i }}>
              <span className="knn-profile-label">{row.label}</span>
              <span className="knn-profile-value">{row.value}</span>
            </div>
          ))}
        </div>

        <div className="knn-profile-actions">
          <button
            type="button"
            className="knn-profile-secondary"
            onClick={() => navigate("/history")}
          >
            Watch history
          </button>
          <button
            type="button"
            className="knn-auth-submit knn-profile-logout"
            onClick={onLogout}
          >
            Sign out
          </button>
        </div>
      </div>
    </section>
  );
}
