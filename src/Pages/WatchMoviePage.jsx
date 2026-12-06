import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { moviesData } from "../Data/MoviesList";
import {
  extractThumbnailFromYt,
  getCachedMovieYt,
  hydrateMoviesWithYtCache,
  normalizeMovieKey,
} from "../utils/youtubeCache";

const RATING_KEYS = ["love", "comedy", "melody", "thriller", "action"];
const API_BASE = "http://127.0.0.1:8000";

export default function WatchMoviePage({ onSelectMovie }) {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const movie = useMemo(() => {
    if (location.state?.movie) return location.state.movie;
    return moviesData.find((m) => String(m.id) === String(id)) || moviesData[0];
  }, [location.state?.movie, id]);

  const ytDetails = useMemo(() => {
    if (location.state?.ytDetails) return location.state.ytDetails;
    return movie ? getCachedMovieYt(movie.title, movie.year) : null;
  }, [location.state?.ytDetails, movie]);

  const [knnList, setKnnList] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(false);

  const [ytMap, setYtMap] = useState(() => {
    const map = {};
    for (const m of moviesData) {
      const cached = getCachedMovieYt(m.title, m.year);
      if (cached) {
        map[normalizeMovieKey(m.title, m.year)] = cached;
      }
    }
    return map;
  });

  useEffect(() => {
    if (!movie?.ratings) return;
    let active = true;
    setLoadingRecs(true);

    const preferences = RATING_KEYS.map((key) =>
      Number(movie.ratings[key] ?? 0)
    );

    fetch(`${API_BASE}/recommend`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        preferences,
        k: 6,
        exclude_title: movie.title,
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        const recs = Array.isArray(data.recommendations)
          ? data.recommendations
          : [];
        setKnnList(recs);

        const recMovies = recs.map((item) => item.movie).filter(Boolean);
        hydrateMoviesWithYtCache(recMovies, {
          batchSize: 3,
          delayMs: 200,
          onProgress: (updated) => {
            if (active) {
              setYtMap((prev) => ({ ...prev, ...updated }));
            }
          },
        }).catch((err) => console.error("Sidebar YT cache error:", err));
      })
      .catch((err) => {
        console.error("FastAPI /recommend error:", err);
        if (active) setKnnList([]);
      })
      .finally(() => {
        if (active) setLoadingRecs(false);
      });

    return () => {
      active = false;
    };
  }, [movie]);

  const handleRecClick = (recMovie) => {
    const key = normalizeMovieKey(recMovie.title, recMovie.year);
    const cachedYt = ytMap[key] || getCachedMovieYt(recMovie.title, recMovie.year);

    if (onSelectMovie) {
      onSelectMovie(recMovie, cachedYt || null);
    } else {
      navigate(`/watch/${recMovie.id}`, {
        state: { movie: recMovie, ytDetails: cachedYt || null },
      });
    }
  };

  const embedSrc = ytDetails?.embedUrl
    ? `${ytDetails.embedUrl}?autoplay=1`
    : ytDetails?.videoId
    ? `https://www.youtube.com/embed/${ytDetails.videoId}?autoplay=1`
    : movie?.youtubeId
    ? `https://www.youtube.com/embed/${movie.youtubeId}?autoplay=1`
    : null;

  return (
    <section className="knn-watch-page" aria-label="Watch Movie">
      <div className="knn-watch-topbar">
        <button
          type="button"
          className="knn-auth-back"
          onClick={() => navigate("/")}
        >
          ← Back
        </button>
      </div>

      <div className="knn-watch-layout">
        <div className="knn-watch-main">
          <div className="knn-player-box">
            {embedSrc ? (
              <iframe
                src={embedSrc}
                title={ytDetails?.title || movie?.title}
                className="knn-player-iframe"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="knn-player-fallback">
                <h3>Video stream unavailable right now</h3>
                <p>
                  {movie?.title} ({movie?.year}) could not load a playable YouTube
                  embed.
                </p>
              </div>
            )}
          </div>

          <div className="knn-watch-details">
            <span className="knn-auth-badge">
              {movie?.era?.toUpperCase()} • {movie?.year}
            </span>
            <h1>{ytDetails?.title || movie?.title}</h1>
            {ytDetails?.channelTitle && (
              <p className="knn-watch-channel">Channel: {ytDetails.channelTitle}</p>
            )}
            {movie?.ratings && (
              <div className="knn-mood-chips">
                {RATING_KEYS.map((k) => (
                  <span key={k} className="knn-mood-chip">
                    {k}: {(movie.ratings[k] ?? 0).toFixed(1)}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <aside className="knn-watch-sidebar" aria-label="KNN Recommended Movies">
          <div className="knn-sidebar-header">
            <span className="knn-auth-badge">FASTAPI KNN</span>
            <h2>Similar to {movie?.title}</h2>
            <p>Nearest movies from Python backend</p>
          </div>

          {loadingRecs && <p className="knn-sidebar-meta">Finding matches...</p>}

          <div className="knn-sidebar-list">
            {knnList.map(({ movie: rec, distance }) => {
              if (!rec) return null;
              const key = normalizeMovieKey(rec.title, rec.year);
              const thumb =
                extractThumbnailFromYt(ytMap[key]) ||
                (rec.youtubeId
                  ? `https://i.ytimg.com/vi/${rec.youtubeId}/hqdefault.jpg`
                  : null);

              return (
                <div
                  key={rec.id ?? rec.title}
                  className="knn-sidebar-card"
                  role="button"
                  tabIndex={0}
                  onClick={() => handleRecClick(rec)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleRecClick(rec);
                    }
                  }}
                >
                  <div className="knn-sidebar-thumb-wrap">
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={rec.title}
                        className="knn-sidebar-thumb"
                        loading="lazy"
                      />
                    ) : (
                      <div className="knn-sidebar-thumb-placeholder">
                        {rec.year}
                      </div>
                    )}
                  </div>

                  <div className="knn-sidebar-info">
                    <h3>{rec.title}</h3>
                    <span className="knn-sidebar-meta">
                      {rec.year} • {rec.era}
                    </span>
                    <span className="knn-sidebar-match">
                      Distance: {distance}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </section>
  );
}