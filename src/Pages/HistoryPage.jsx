import { useEffect, useMemo, useState } from "react";

import { getAllUserHistory } from "../services/HistoryService";
import { moviesData } from "../Data/MoviesList";
import { fetchMovieFromYouTube } from "../utils/fetchMovieFromYouTube";

const ytCache = new Map();

function extractYtThumbnail(ytDetails) {
  if (!ytDetails) return null;
  return (
    ytDetails.thumbnail ||
    ytDetails.poster ||
    ytDetails.image ||
    ytDetails.thumbnails?.high?.url ||
    ytDetails.thumbnails?.medium?.url ||
    ytDetails.thumbnails?.default?.url ||
    null
  );
}

function dayKey(date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function dayLabel(date) {
  const now = new Date();
  const yesterday = new Date();
  yesterday.setDate(now.getDate() - 1);
  if (dayKey(date) === dayKey(now)) return "Today";
  if (dayKey(date) === dayKey(yesterday)) return "Yesterday";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function timeLabel(date) {
  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function groupByDay(entries) {
  const groups = [];
  for (const entry of entries) {
    const date = new Date(entry.dateTime);
    if (Number.isNaN(date.getTime())) continue;
    const key = dayKey(date);
    const last = groups[groups.length - 1];
    if (last && last.key === key) {
      last.items.push({ ...entry, date });
    } else {
      groups.push({
        key,
        label: dayLabel(date),
        items: [{ ...entry, date }],
      });
    }
  }
  return groups;
}

function findMovie(title) {
  const key = title?.toLowerCase();
  return key ? moviesData.find((m) => m.title.toLowerCase() === key) : undefined;
}

export default function HistoryPage({ user, onSelectMovie, onSignIn, onBack }) {
  const [items, setItems] = useState([]);
  const [thumbnails, setThumbnails] = useState({});
  const [loading, setLoading] = useState(Boolean(user?.email));
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!user?.email) return undefined;

    let active = true;
    setLoading(true);
    setError("");

    getAllUserHistory(user.email)
      .then(async (list) => {
        if (!active) return;

        const sorted = [...list].sort(
          (a, b) => new Date(b.dateTime) - new Date(a.dateTime)
        );
        setItems(sorted);
        setLoading(false);

        const uniqueTitles = [
          ...new Set(sorted.map((entry) => entry.movieTitle).filter(Boolean)),
        ];

        const entries = await Promise.all(
          uniqueTitles.map(async (title) => {
            const cacheKey = title.toLowerCase();
            if (ytCache.has(cacheKey)) return [cacheKey, ytCache.get(cacheKey)];

            try {
              const details = await fetchMovieFromYouTube(
                title,
                findMovie(title)?.year
              );
              const thumb = extractYtThumbnail(details);
              ytCache.set(cacheKey, thumb);
              return [cacheKey, thumb];
            } catch {
              ytCache.set(cacheKey, null);
              return [cacheKey, null];
            }
          })
        );

        if (!active) return;
        setThumbnails((prev) => ({ ...prev, ...Object.fromEntries(entries) }));
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Could not load your watch history.");
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.email, attempt]);

  const groups = useMemo(() => groupByDay(items), [items]);
  const uniqueCount = useMemo(
    () => new Set(items.map((i) => i.movieTitle?.toLowerCase())).size,
    [items]
  );

  const header = (
    <header className="knn-h-head-banner">
      <div className="knn-h-head-title-wrap">
        <span className="knn-h-eyebrow-tag">CONTINUE WATCHING</span>
        <h1 className="knn-h-glow-title">Watch History</h1>
        <p className="knn-h-subtext">Your personal timeline of watched cinema</p>
      </div>
      <button type="button" className="knn-h-back-btn" onClick={onBack}>
        <span className="knn-h-back-arrow">←</span>
        <span>Back to Movies</span>
      </button>
    </header>
  );

  if (!user) {
    return (
      <section className="knn-h-shell" aria-label="Watch history">
        <div className="knn-h-orb knn-h-orb-1" />
        <div className="knn-h-orb knn-h-orb-2" />

        <div className="knn-h-container">
          {header}
          <div className="knn-h-empty-card">
            <div className="knn-h-empty-icon">🔒</div>
            <h2>Sign in to view your history</h2>
            <p>Your watch activity is synchronized across all your devices once logged in.</p>
            <button type="button" className="knn-h-primary-cta" onClick={onSignIn}>
              <span>Sign In Now</span>
              <span className="knn-h-cta-arrow">→</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="knn-h-shell" aria-label="Watch history">
      {/* Background Glow Orbs */}
      <div className="knn-h-orb knn-h-orb-1" />
      <div className="knn-h-orb knn-h-orb-2" />

      <div className="knn-h-container">
        {header}

        {loading && (
          <div className="knn-h-grid-skeleton" aria-busy="true" aria-label="Loading watch history">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="knn-h-card-skeleton" style={{ "--delay": `${i * 0.1}s` }}>
                <div className="knn-h-poster-skeleton" />
                <div className="knn-h-info-skeleton">
                  <div className="knn-h-ghost-bar long" />
                  <div className="knn-h-ghost-bar short" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="knn-h-empty-card error" role="alert">
            <div className="knn-h-empty-icon">⚠️</div>
            <h2>Could not load watch history</h2>
            <p>{error}</p>
            <button
              type="button"
              className="knn-h-primary-cta"
              onClick={() => setAttempt((n) => n + 1)}
            >
              <span>Try Again</span>
            </button>
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="knn-h-empty-card">
            <div className="knn-h-empty-icon">🎞️</div>
            <h2>No history recorded yet</h2>
            <p>Explore Tamil cinema on KNN home page and watch your first title!</p>
            <button type="button" className="knn-h-primary-cta" onClick={onBack}>
              <span>Discover Movies</span>
              <span className="knn-h-cta-arrow">→</span>
            </button>
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <>
            {/* Stats Overview Tiles */}
            <div className="knn-h-stats-row">
              <div className="knn-h-stat-tile">
                <span className="knn-h-stat-num">{items.length}</span>
                <span className="knn-h-stat-label">Total Views</span>
              </div>
              <div className="knn-h-stat-tile highlight">
                <span className="knn-h-stat-num">{uniqueCount}</span>
                <span className="knn-h-stat-label">Unique Movies</span>
              </div>
              <div className="knn-h-stat-tile">
                <span className="knn-h-stat-num">{groups[0]?.label}</span>
                <span className="knn-h-stat-label">Recent Activity</span>
              </div>
            </div>

            {/* Timeline Day Groups */}
            <div className="knn-h-timeline">
              {groups.map((group, groupIdx) => (
                <div key={group.key} className="knn-h-day-section" style={{ "--g-i": groupIdx }}>
                  <div className="knn-h-day-header">
                    <span className="knn-h-timeline-node" />
                    <h2>{group.label}</h2>
                    <span className="knn-h-timeline-line" />
                  </div>

                  <div className="knn-h-items-grid">
                    {group.items.map((entry, idx) => {
                      const movie = findMovie(entry.movieTitle);
                      const poster = thumbnails[entry.movieTitle?.toLowerCase()];
                      const key = `${entry.id ?? "row"}-${entry.dateTime}-${idx}`;

                      return (
                        <div
                          key={key}
                          className="knn-h-movie-card"
                          style={{ "--i": idx }}
                          onClick={movie ? () => onSelectMovie?.(movie) : undefined}
                          role={movie ? "button" : undefined}
                          tabIndex={movie ? 0 : undefined}
                        >
                          <div className="knn-h-poster-frame">
                            {poster ? (
                              <img src={poster} alt={entry.movieTitle} loading="lazy" />
                            ) : (
                              <div className="knn-h-poster-fallback">
                                <span>{entry.movieTitle?.charAt(0) || "🎬"}</span>
                              </div>
                            )}
                            <div className="knn-h-poster-overlay">
                              <span className="knn-h-play-badge">▶</span>
                            </div>
                          </div>

                          <div className="knn-h-card-details">
                            <h3 className="knn-h-movie-title">{entry.movieTitle}</h3>
                            {movie && (
                              <div className="knn-h-movie-tags">
                                <span className="knn-h-tag">{movie.year}</span>
                                <span className="knn-h-tag era">{movie.era}</span>
                              </div>
                            )}
                            <span className="knn-h-timestamp">🕒 {timeLabel(entry.date)}</span>
                          </div>

                          {movie && (
                            <div className="knn-h-rewatch-cta">
                              <span>Rewatch</span>
                              <span className="knn-h-arrow">→</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
