import { Navigate } from "react-router-dom";

export default function ProfilePage({ user, onLogout, onBack }) {
  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <section className="knn-auth-shell" aria-label="User Profile">
      <div className="knn-auth-glow" />

      <div className="knn-auth-card">
        <div className="knn-auth-top">
          <button type="button" className="knn-auth-back" onClick={onBack}>
            ← Back to Movies
          </button>
          <span className="knn-auth-badge">MEMBER PROFILE</span>
        </div>

        <div className="knn-auth-header">
          <h1>{user.name || "KNN Viewer"}</h1>
          <p>Your active KNN Tamil Cinema profile and recommendation sync.</p>
        </div>

        <div className="knn-profile-list">
          <div className="knn-profile-row">
            <span className="knn-profile-label">Name</span>
            <span className="knn-profile-value">{user.name || "—"}</span>
          </div>

          <div className="knn-profile-row">
            <span className="knn-profile-label">Email</span>
            <span className="knn-profile-value">{user.email || "—"}</span>
          </div>

          <div className="knn-profile-row">
            <span className="knn-profile-label">Password</span>
            <span className="knn-profile-value">••••••••••••</span>
          </div>
        </div>

        <button
          type="button"
          className="knn-auth-submit knn-profile-logout"
          onClick={onLogout}
        >
          Sign Out
        </button>
      </div>
    </section>
  );
}