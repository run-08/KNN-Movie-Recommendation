import { useEffect, useState } from "react";

import { getAllUserHistory, getLocalHistory } from "../services/HistoryService";
import { moviesData } from "../Data/MoviesList";
import { fetchMovieFromYouTube } from "../utils/fetchMovieFromYouTube";

const ytCache = new Map();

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

export default function HistoryPage({ user, onSelectMovie, onBack }) {
  const [items, setItems] = useState([]);
  const [thumbnails, setThumbnails] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const source = user?.email
      ? getAllUserHistory(user.email).catch(() => getLocalHistory())
      : Promise.resolve(getLocalHistory());

    let active = true;
    setLoading(true);
    setError("");

    source
      .then(async (list) => {
        if (!active) return;

        const sorted = [...list].sort(
          (a, b) => new Date(b.dateTime) - new Date(a.dateTime)
        );
        setItems(sorted);

        const uniqueTitles = [
          ...new Set(sorted.map((entry) => entry.movieTitle).filter(Boolean)),
        ];

        const entries = await Promise.all(
          uniqueTitles.map(async (title) => {
            const cacheKey = title.toLowerCase();
            if (ytCache.has(cacheKey)) {
              return [cacheKey, ytCache.get(cacheKey)];
            }

            const matchedMovie = moviesData.find(
              (m) => m.title.toLowerCase() === cacheKey
            );

            try {
              const details = await fetchMovieFromYouTube(
                title,
                matchedMovie?.year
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
        setThumbnails((prev) => ({
          ...prev,
          ...Object.fromEntries(entries),
        }));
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
    // Guests can view the history saved on this device.
  }

  return (
    <section className="knn-history-page" aria-label="Watch History">
      <div className="knn-history-header">
        <div>
          <span className="knn-auth-badge">WATCH HISTORY</span>
          <h1>Recently Watched</h1>
          <p>{user ? `Movies you have opened while signed in as ${user.name || user.email}.` : "Movies you opened on this device."}</p>
        </div>

        <button type="button" className="knn-auth-back" onClick={onBack}>
          ← Back to Movies
        </button>
      </div>

      {loading && <div className="knn-history-state">Loading watch history...</div>}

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
            const cacheKey = entry.movieTitle?.toLowerCase() || "";
            const matchedMovie = moviesData.find(
              (m) => m.title.toLowerCase() === cacheKey
            );
            const posterUrl = thumbnails[cacheKey];

            return (
              <div
                key={`${entry.id ?? "row"}-${entry.dateTime}-${idx}`}
                className="knn-history-item"
                onClick={() => matchedMovie && onSelectMovie?.(matchedMovie)}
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