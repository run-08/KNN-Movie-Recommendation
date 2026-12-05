import { useState, useEffect } from 'react';
import Ramayana from '../assets/Ramayana.jpg';
import Dhuranthur from '../assets/Dhuranthur.avif';
import jailer2 from '../assets/Jailer2.jpg';
import OM from '../assets/OM.jpg';
import Baththa from '../assets/Baththa.jpg';
import { fetchMovieFromYouTube } from '../utils/fetchMovieFromYouTube';

export default function LatestMovies({ onMovieOpened }) {
  const trendingMovies = [
    { id: 1, title: 'Ramayana', year: 2026, image: Ramayana },
    { id: 2, title: 'Dhurandhar', year: 2025, image: Dhuranthur },
    { id: 3, title: 'Jailer 2', year: 2026, image: jailer2 },
    { id: 4, title: 'OM', year: 2026, image: OM },
    { id: 5, title: 'Baththa', year: 2026, image: Baththa },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [ytDetails, setYtDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (selectedMovie) return;

    const timer = setInterval(() => {
      setCurrentIndex((prevIndex) =>
        prevIndex === trendingMovies.length - 1 ? 0 : prevIndex + 1
      );
    }, 4000);

    return () => clearInterval(timer);
  }, [currentIndex, trendingMovies.length, selectedMovie]);

  const handleSelectMovie = async (movie, index) => {
    onMovieOpened?.(movie);
    setCurrentIndex(index);
    setSelectedMovie(movie);
    setYtDetails(null);
    setError('');
    setLoading(true);

    try {
      const details = await fetchMovieFromYouTube(movie.title, movie.year);
      if (!details) {
        setError('No embeddable YouTube result found for this movie.');
      } else {
        setYtDetails(details);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch from YouTube API');
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    setSelectedMovie(null);
    setYtDetails(null);
    setError('');
  };

  const handlePrev = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? trendingMovies.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setCurrentIndex((prev) =>
      prev === trendingMovies.length - 1 ? 0 : prev + 1
    );
  };

  const currentMovie = trendingMovies[currentIndex];

  return (
    <>
      {/* Top Hero Banner */}
      <div className="lm">
        <div className="top-rated-movies">
          <div
            className="banner-backdrop"
            style={{ backgroundImage: `url(${currentMovie.image})` }}
          />

          <img
            src={currentMovie.image}
            alt={currentMovie.title}
            onClick={() => handleSelectMovie(currentMovie, currentIndex)}
          />

          <div className="banner-overlay">
            <span className="trending-badge">Trending #{currentIndex + 1}</span>
            <h2 className="movie-title">{currentMovie.title}</h2>
            <button
              type="button"
              className="watch-btn"
              onClick={() => handleSelectMovie(currentMovie, currentIndex)}
            >
              ▶ Watch Now
            </button>
          </div>

          <button
            type="button"
            className="carousel-arrow prev"
            onClick={handlePrev}
            aria-label="Previous movie"
          >
            ‹
          </button>

          <button
            type="button"
            className="carousel-arrow next"
            onClick={handleNext}
            aria-label="Next movie"
          >
            ›
          </button>

          <div className="carousel-dots">
            {trendingMovies.map((movie, index) => (
              <button
                key={movie.id}
                type="button"
                className={`dot ${currentIndex === index ? 'active' : ''}`}
                onClick={() => setCurrentIndex(index)}
                title={movie.title}
                aria-label={`Show ${movie.title}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Trending Movies Grid Below Banner */}
      <section className="trending-section">
        <div className="section-header">
          <h3>Trending Now</h3>
          <span className="movie-count">{trendingMovies.length} Movies</span>
        </div>

        <div className="movie-grid">
          {trendingMovies.map((movie, index) => (
            <div
              key={movie.id}
              className={`movie-card ${currentIndex === index ? 'selected' : ''}`}
              onClick={() => handleSelectMovie(movie, index)}
            >
              <img src={movie.image} alt={movie.title} />
              <div className="movie-card-body">
                <span className="card-rank">#{index + 1}</span>
                <p className="card-title">{movie.title}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      {selectedMovie && (
        <div className="video-modal-backdrop" onClick={closeModal}>
          <div className="video-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="video-modal-header">
              <h4>{selectedMovie.title}</h4>
              <button
                type="button"
                className="close-modal-btn"
                onClick={closeModal}
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            {loading && <p style={{ padding: '20px' }}>Fetching details from YouTube...</p>}
            {error && <p style={{ padding: '20px', color: '#ff8080' }}>{error}</p>}

            {ytDetails && (
              <>
                <div className="video-responsive">
                  <iframe
                    src={`${ytDetails.embedUrl}?autoplay=1&rel=0`}
                    title={ytDetails.videoTitle}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>

                <div style={{ padding: '16px' }}>
                  <h3 style={{ marginBottom: '6px' }}>{ytDetails.videoTitle}</h3>
                  <p style={{ fontSize: '0.85rem', opacity: 0.75, marginBottom: '10px' }}>
                    Channel: {ytDetails.channelTitle}
                  </p>
                  {ytDetails.thumbnail && (
                    <img
                      src={ytDetails.thumbnail}
                      alt={ytDetails.videoTitle}
                      style={{
                        width: '180px',
                        borderRadius: '6px',
                        marginBottom: '10px',
                        display: 'block',
                      }}
                    />
                  )}
                  <p style={{ fontSize: '0.9rem', lineHeight: 1.5, opacity: 0.9 }}>
                    {ytDetails.description || 'No description available.'}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}