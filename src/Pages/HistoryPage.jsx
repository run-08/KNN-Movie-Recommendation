import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { getAllUserHistory } from "../services/HistoryService";
import { moviesData } from "../Data/MoviesList";
import {
  extractThumbnailFromYt,
  getCachedMovieYt,
  getOrFetchMovieYt,
  normalizeMovieKey,
} from "../utils/youtubeCache";

function formatWatchedAt(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function HistoryPage({ user, onSelectMovie, onBack }) {
  const [items, setItems] = useState([]);
  const [ytDetailsMap, setYtDetailsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.email) return;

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

        // 1. Hydrate immediately from localStorage cache
        const initialMap = {};
        const uncachedTitles = [];

        const uniqueTitles = [
          ...new Set(sorted.map((entry) => entry.movieTitle).filter(Boolean)),
        ];

        for (const title of uniqueTitles) {
          const matchedMovie = moviesData.find(
            (m) => m.title.toLowerCase() === title.toLowerCase()
          );
          const key = normalizeMovieKey(title, matchedMovie?.year);
          const cached = getCachedMovieYt(title, matchedMovie?.year);

          if (cached) {
            initialMap[key] = cached;
          } else {
            uncachedTitles.push({ title, year: matchedMovie?.year, key });
          }
        }

        if (active && Object.keys(initialMap).length > 0) {
          setYtDetailsMap((prev) => ({ ...prev, ...initialMap }));
        }

        // 2. Fetch only movies not yet in localStorage (and store them in cache)
        if (uncachedTitles.length > 0) {
          const fetchedEntries = await Promise.all(
            uncachedTitles.map(async ({ title, year, key }) => {
              try {
                const details = await getOrFetchMovieYt(title, year);
                return [key, details];
              } catch {
                return [key, null];
              }
            })
          );

          if (active) {
            setYtDetailsMap((prev) => ({
              ...prev,
              ...Object.fromEntries(fetchedEntries),
            }));
          }
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load watch history.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.email]);

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <section className="knn-history-page" aria-label="Watch History">
      <div className="knn-history-header">
        <div>
          <span className="knn-auth-badge">WATCH HISTORY</span>
          <h1>Recently Watched</h1>
          <p>
            Movies you have opened while signed in as {user.name || user.email}.
          </p>
        </div>

        <button type="button" className="knn-auth-back" onClick={onBack}>
          ← Back to Movies
        </button>
      </div>

      {loading && (
        <div className="knn-history-state">Loading watch history...</div>
      )}

      {!loading && error && (
        <div className="knn-auth-alert knn-auth-alert--error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="knn-history-empty">
          <h3>No watch history yet</h3>
          <p>Pick any Tamil movie from Home to start building your watch log.</p>
          <button type="button" className="knn-auth-submit" onClick={onBack}>
            Browse Movies
          </button>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <div className="knn-history-list">
          {items.map((entry, idx) => {
            const matchedMovie = moviesData.find(
              (m) => m.title.toLowerCase() === entry.movieTitle?.toLowerCase()
            );
            const cacheKey = normalizeMovieKey(
              entry.movieTitle,
              matchedMovie?.year
            );
            const ytDetails = ytDetailsMap[cacheKey] || null;
            const posterUrl = extractThumbnailFromYt(ytDetails);

            return (
              <div
                key={`${entry.id ?? "row"}-${entry.dateTime}-${idx}`}
                className="knn-history-item"
                onClick={() =>
                  matchedMovie && onSelectMovie?.(matchedMovie, ytDetails)
                }
                role={matchedMovie ? "button" : undefined}
                tabIndex={matchedMovie ? 0 : undefined}
              >
                {posterUrl && (
                  <img
                    src={posterUrl}
                    alt={entry.movieTitle}
                    className="knn-history-poster"
                  />
                )}

                <div className="knn-history-info">
                  <h3>{entry.movieTitle}</h3>
                  {matchedMovie && (
                    <span className="knn-history-meta">
                      {matchedMovie.year} • {matchedMovie.era}
                    </span>
                  )}
                  <span className="knn-history-time">
                    Watched on {formatWatchedAt(entry.dateTime)}
                  </span>
                </div>

                {matchedMovie && (
                  <span className="knn-history-rewatch">Watch Again →</span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}