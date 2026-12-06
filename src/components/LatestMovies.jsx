import { useEffect, useMemo, useState } from "react";
import { moviesData } from "../Data/MoviesList";
import {
  extractThumbnailFromYt,
  getCachedMovieYt,
  hydrateMoviesWithYtCache,
  normalizeMovieKey,
} from "../utils/youtubeCache";

const ERA_FILTERS = [
  { key: "all", label: "All Eras" },
  { key: "90s", label: "90s" },
  { key: "2000s", label: "2000s" },
  { key: "current", label: "2010s – 2026" },
];

const GENRE_FILTERS = [
  { key: "all", label: "All Moods" },
  { key: "love", label: "Love" },
  { key: "comedy", label: "Comedy" },
  { key: "melody", label: "Melody" },
  { key: "thriller", label: "Thriller" },
  { key: "action", label: "Action" },
];

function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function LatestMovies({ onSelectMovie }) {
  const [shuffledMovies, setShuffledMovies] = useState(() =>
    shuffleArray(moviesData)
  );
  const [selectedEra, setSelectedEra] = useState("all");
  const [selectedGenre, setSelectedGenre] = useState("all");
  const [sortBy, setSortBy] = useState("shuffled");
  const [slideIndex, setSlideIndex] = useState(0);
  const [heroImgSrc, setHeroImgSrc] = useState(null);

  const [ytMap, setYtMap] = useState(() => {
    const initial = {};
    for (const movie of moviesData) {
      const cached = getCachedMovieYt(movie.title, movie.year);
      if (cached) {
        initial[normalizeMovieKey(movie.title, movie.year)] = cached;
      }
    }
    return initial;
  });

  // Top 6 movies from the shuffled list for the spotlight carousel
  const carouselMovies = useMemo(
    () => shuffledMovies.slice(0, 6),
    [shuffledMovies]
  );

  // Auto-advance carousel every 4.5 seconds
  useEffect(() => {
    if (carouselMovies.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % carouselMovies.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [carouselMovies.length]);

  const filteredMovies = useMemo(() => {
    let result = shuffledMovies.filter((movie) => {
      const matchesEra = selectedEra === "all" || movie.era === selectedEra;
      const matchesGenre =
        selectedGenre === "all" ||
        (movie.ratings && (movie.ratings[selectedGenre] ?? 0) >= 0.75);
      return matchesEra && matchesGenre;
    });

    if (sortBy === "newest") {
      result = [...result].sort((a, b) => b.year - a.year);
    } else if (sortBy === "oldest") {
      result = [...result].sort((a, b) => a.year - b.year);
    } else if (sortBy === "rating") {
      const topScore = (m) =>
        m.ratings ? Math.max(...Object.values(m.ratings)) : 0;
      result = [...result].sort((a, b) => topScore(b) - topScore(a));
    }

    return result;
  }, [shuffledMovies, selectedEra, selectedGenre, sortBy]);

  useEffect(() => {
    let active = true;

    hydrateMoviesWithYtCache(shuffledMovies, {
      batchSize: 5,
      delayMs: 300,
      onProgress: (updatedMap) => {
        if (active) {
          setYtMap(updatedMap);
        }
      },
    }).catch((err) => {
      console.error("Error hydrating YouTube cache:", err);
    });

    return () => {
      active = false;
    };
  }, [shuffledMovies]);

  const handleShuffle = () => {
    setSortBy("shuffled");
    setSlideIndex(0);
    setShuffledMovies(shuffleArray(moviesData));
  };

  const handleResetFilters = () => {
    setSelectedEra("all");
    setSelectedGenre("all");
    setSortBy("shuffled");
  };

  const handleCardClick = (movie) => {
    const key = normalizeMovieKey(movie.title, movie.year);
    const cachedYt = ytMap[key] || getCachedMovieYt(movie.title, movie.year);
    onSelectMovie?.(movie, cachedYt || null);
  };

  const activeSlide = carouselMovies[slideIndex] || carouselMovies[0];
  const activeSlideYt = activeSlide
    ? ytMap[normalizeMovieKey(activeSlide.title, activeSlide.year)]
    : null;

  const baseHeroThumb =
    extractThumbnailFromYt(activeSlideYt, true) ||
    (activeSlide?.youtubeId
      ? `https://i.ytimg.com/vi/${activeSlide.youtubeId}/maxresdefault.jpg`
      : null);

  useEffect(() => {
    setHeroImgSrc(baseHeroThumb);
  }, [baseHeroThumb, activeSlide?.id]);

  return (
    <section className="knn-home-catalog" aria-label="Tamil Movies Catalog">
      {/* ==================== SPOTLIGHT CAROUSEL ==================== */}
      {activeSlide && (
        <div className="knn-hero-carousel" aria-label="Featured Movies Carousel">
          {heroImgSrc && (
            <img
              src={heroImgSrc}
              alt=""
              aria-hidden="true"
              className="knn-hero-bg"
              onError={() => {
                if (heroImgSrc.includes("maxresdefault")) {
                  setHeroImgSrc(
                    heroImgSrc.replace("maxresdefault", "hqdefault")
                  );
                } else {
                  setHeroImgSrc(null);
                }
              }}
            />
          )}

          <div className="knn-hero-content">
            <div className="knn-hero-overlay">
              <span className="knn-auth-badge">
                FEATURED SPOTLIGHT • {activeSlide.era.toUpperCase()}
              </span>
              <h1>{activeSlide.title}</h1>
              <p className="knn-hero-meta">
                Released in {activeSlide.year} • Top Mood:{" "}
                {Object.entries(activeSlide.ratings || {})
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 2)
                  .map(([k]) => k.charAt(0).toUpperCase() + k.slice(1))
                  .join(" & ")}
              </p>

              <div className="knn-hero-actions">
                <button
                  type="button"
                  className="knn-hero-watch-btn"
                  onClick={() => handleCardClick(activeSlide)}
                >
                  ▶ Watch Now
                </button>

                <div className="knn-hero-nav">
                  <button
                    type="button"
                    className="knn-hero-arrow"
                    aria-label="Previous slide"
                    onClick={() =>
                      setSlideIndex(
                        (prev) =>
                          (prev - 1 + carouselMovies.length) %
                          carouselMovies.length
                      )
                    }
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className="knn-hero-arrow"
                    aria-label="Next slide"
                    onClick={() =>
                      setSlideIndex((prev) => (prev + 1) % carouselMovies.length)
                    }
                  >
                    ›
                  </button>
                </div>
              </div>

              <div
                className="knn-hero-dots"
                role="tablist"
                aria-label="Carousel slides"
              >
                {carouselMovies.map((m, idx) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-label={`Show ${m.title}`}
                    className={`knn-hero-dot ${
                      idx === slideIndex ? "knn-hero-dot--active" : ""
                    }`}
                    onClick={() => setSlideIndex(idx)}
                  />
                ))}
              </div>
            </div>

            {heroImgSrc && (
              <div
                className="knn-hero-frame"
                onClick={() => handleCardClick(activeSlide)}
              >
                <img
                  src={heroImgSrc}
                  alt={activeSlide.title}
                  className="knn-hero-poster-img"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== FILTER & SHUFFLE CONTROLS ==================== */}
      <div className="knn-catalog-header">
        <div>
          <span className="knn-auth-badge">KNN TAMIL CINEMA</span>
          <h2>Discover Tamil Movies ({filteredMovies.length})</h2>
          <p>
            Shuffled across eras & moods. Filter by decade or genre, or click
            Shuffle for a fresh mix.
          </p>
        </div>

        <div className="knn-catalog-actions">
          <button
            type="button"
            className="knn-shuffle-btn"
            onClick={handleShuffle}
          >
            🔀 Shuffle
          </button>

          <select
            className="knn-filter-select"
            aria-label="Filter by mood"
            value={selectedGenre}
            onChange={(e) => setSelectedGenre(e.target.value)}
          >
            {GENRE_FILTERS.map((g) => (
              <option key={g.key} value={g.key}>
                {g.label}
              </option>
            ))}
          </select>

          <select
            className="knn-filter-select"
            aria-label="Sort movies"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="shuffled">Order: Shuffled</option>
            <option value="newest">Year: Newest First</option>
            <option value="oldest">Year: Oldest First</option>
            <option value="rating">Rating: Highest First</option>
          </select>
        </div>
      </div>

      <div className="knn-era-filters" role="tablist" aria-label="Filter by era">
        {ERA_FILTERS.map((era) => (
          <button
            key={era.key}
            type="button"
            role="tab"
            aria-selected={selectedEra === era.key}
            className={`knn-era-btn ${
              selectedEra === era.key ? "knn-era-btn--active" : ""
            }`}
            onClick={() => setSelectedEra(era.key)}
          >
            {era.label}
          </button>
        ))}

        {(selectedEra !== "all" ||
          selectedGenre !== "all" ||
          sortBy !== "shuffled") && (
          <button
            type="button"
            className="knn-era-btn knn-era-btn--reset"
            onClick={handleResetFilters}
          >
            ✕ Reset
          </button>
        )}
      </div>

      {/* ==================== MOVIE GRID ==================== */}
      {filteredMovies.length === 0 ? (
        <div className="knn-history-empty" style={{ marginTop: "1.2rem" }}>
          <h3>No movies match those filters</h3>
          <p>Try switching the era or mood filter to see more Tamil films.</p>
          <button
            type="button"
            className="knn-auth-submit"
            onClick={handleResetFilters}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="knn-movie-grid" style={{ marginTop: "1.2rem" }}>
          {filteredMovies.map((movie) => {
            const key = normalizeMovieKey(movie.title, movie.year);
            const ytDetails = ytMap[key];
            const thumb =
              extractThumbnailFromYt(ytDetails) ||
              (movie.youtubeId
                ? `https://i.ytimg.com/vi/${movie.youtubeId}/hqdefault.jpg`
                : null);

            const ratingValues = movie.ratings
              ? Object.values(movie.ratings).filter((v) => typeof v === "number")
              : [];
            const topRating =
              ratingValues.length > 0
                ? Math.max(...ratingValues).toFixed(1)
                : "4.5";

            return (
              <article
                key={movie.id}
                className="knn-movie-card"
                onClick={() => handleCardClick(movie)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleCardClick(movie);
                  }
                }}
              >
                <div className="knn-movie-poster-wrap">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={movie.title}
                      className="knn-movie-poster"
                      loading="lazy"
                    />
                  ) : (
                    <div className="knn-movie-poster-placeholder">
                      <span>{movie.year}</span>
                      <small>{movie.era}</small>
                    </div>
                  )}
                  <span className="knn-movie-year-badge">{movie.year}</span>
                </div>

                <div className="knn-movie-card-body">
                  <h3 title={movie.title}>{movie.title}</h3>
                  <div className="knn-movie-card-meta">
                    <span>{movie.era}</span>
                    <span>
                      ★{" "}
                      {selectedGenre !== "all" && movie.ratings?.[selectedGenre]
                        ? `${selectedGenre} ${movie.ratings[selectedGenre].toFixed(2)}`
                        : topRating}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}