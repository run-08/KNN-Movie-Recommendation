import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { moviesData } from '../data/MoviesList' ;
import { fetchMovieFromYouTube } from '../utils/fetchMovieFromYouTube';

export default function WatchMoviePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const stateMovie = location.state?.movie || null;
  const stateYtDetails = location.state?.ytDetails || null;

  const movie =
    stateMovie || moviesData.find((m) => String(m.id) === String(id)) || null;

  const [ytDetails, setYtDetails] = useState(stateYtDetails);
  const [loading, setLoading] = useState(!stateYtDetails);
  const [error, setError] = useState('');

  useEffect(() => {
    // If we already received ytDetails from navigation state, use it immediately
    if (location.state?.ytDetails) {
      setYtDetails(location.state.ytDetails);
      setLoading(false);
      setError('');
      return;
    }

    if (!movie) {
      setLoading(false);
      setError('Movie is not available! Updated soon');
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError('');

    fetchMovieFromYouTube(movie.title, movie.year)
      .then((details) => {
        if (cancelled) return;
        if (!details) {
          setError('No embeddable YouTube video found for this movie.');
        } else {
          setYtDetails(details);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Failed to load YouTube video');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, movie, location.state]);

  return (
    <div className="watch-page">
      <button
        type="button"
        className="back-btn"
        onClick={() => navigate(-1)}
      >
        ← Back
      </button>

      {loading && <p className="watch-status">Loading video from YouTube...</p>}
      {error && <p className="watch-error">{error}</p>}

      {ytDetails && (
        <div className="watch-container">
          <div className="video-responsive">
            <iframe
              src={`${ytDetails.embedUrl}?autoplay=1&rel=0`}
              title={ytDetails.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>

          <div className="watch-info">
            <h2>{ytDetails.title}</h2>
            {movie && (
              <p className="watch-meta">
                {movie.title} ({movie.year}) • {ytDetails.channelTitle}
              </p>
            )}
            {ytDetails.thumbnail && (
              <img
                src={ytDetails.thumbnail}
                alt={ytDetails.title}
                className="watch-thumb"
              />
            )}
            <p className="watch-description">
              {ytDetails.description || 'No description available.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}