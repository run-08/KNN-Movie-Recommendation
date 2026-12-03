import { useState, useEffect } from 'react';
import Ramayana from '../assets/Ramayana.jpg';
import Dhuranthur from '../assets/Dhuranthur.avif';
import jailer2 from '../assets/Jailer2.jpg';
import OM from '../assets/OM.jpg';
import Baththa from '../assets/Baththa.jpg';

export default function LatestMovies() {
  const trendingMovies = [
    { id: 1, title: 'Ramayana', image: Ramayana },
    { id: 2, title: 'Dhurandhar', image: Dhuranthur },
    { id: 3, title: 'Jailer 2', image: jailer2 },
    { id: 4, title: 'OM', image: OM },
    { id: 5, title: 'Baththa', image: Baththa },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prevIndex) =>
        prevIndex === trendingMovies.length - 1 ? 0 : prevIndex + 1
      );
    }, 4000);

    return () => clearInterval(timer);
  }, [currentIndex, trendingMovies.length]);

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
          />

          <div className="banner-overlay">
            <span className="trending-badge">Trending #{currentIndex + 1}</span>
            <h2 className="movie-title">{currentMovie.title}</h2>
            <button
              type="button"
              className="watch-btn"
              onClick={() => alert(`Opening ${currentMovie.title}`)}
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

      {/* Content Below the Banner */}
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
              onClick={() => {
                setCurrentIndex(index);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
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
    </>
  );
}