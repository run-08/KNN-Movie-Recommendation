import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { moviesData } from '../Data/MoviesList';
import '../index.css';

export default function Navbar({
  onSelectMovie,
  user,
  onOpenProfile,
  onOpenHistory,
  onLogout,
}) {
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [notAvailableMsg, setNotAvailableMsg] = useState('');
  const [showDownloadNotice, setShowDownloadNotice] = useState(false);
  const searchBoxRef = useRef(null);

  const filteredMovies = query.trim()
    ? moviesData.filter((movie) =>
        movie.title.toLowerCase().includes(query.trim().toLowerCase())
      )
    : [];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleChooseFromList = (movie) => {
    setQuery(movie.title);
    setShowDropdown(false);
    setNotAvailableMsg('');
    if (onSelectMovie) {
      onSelectMovie(movie);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();

    if (!trimmed) {
      setNotAvailableMsg('Movie is not available! Updated soon');
      setShowDropdown(true);
      return;
    }

    const exactMatch = moviesData.find(
      (m) => m.title.toLowerCase() === trimmed.toLowerCase()
    );

    if (exactMatch) {
      handleChooseFromList(exactMatch);
    } else {
      setNotAvailableMsg('Movie is not available! Updated soon');
      setShowDropdown(true);
    }
  };

  return (
    <>
      <div className="navbar">
        <span className="knn-logo" onClick={() => navigate('/')}>
          KNN
        </span>

        <div className="nav-search-wrapper" ref={searchBoxRef}>
          {searchOpen ? (
            <form className="nav-search-form" onSubmit={handleSearchSubmit}>
              <input
                type="text"
                className="nav-search-input"
                placeholder="Search 100 Tamil movies..."
                value={query}
                autoFocus
                onChange={(e) => {
                  setQuery(e.target.value);
                  setNotAvailableMsg('');
                  setShowDropdown(true);
                }}
                onFocus={() => setShowDropdown(true)}
              />
              <button type="submit" className="nav-search-submit" title="Search">
                🔍
              </button>
              <button
                type="button"
                className="nav-search-close"
                onClick={() => {
                  setSearchOpen(false);
                  setQuery('');
                  setShowDropdown(false);
                  setNotAvailableMsg('');
                }}
                title="Close search"
              >
                ✕
              </button>
            </form>
          ) : (
            <button
              type="button"
              className="nav-search-icon-btn"
              onClick={() => setSearchOpen(true)}
              title="Search movies"
              aria-label="Open search"
            >
              🔍 Search
            </button>
          )}

          {searchOpen && showDropdown && (
            <div className="search-dropdown">
              {notAvailableMsg ? (
                <div className="search-empty-msg">{notAvailableMsg}</div>
              ) : query.trim() === '' ? (
                <div className="search-hint-msg">
                  Type a movie name and select from the list...
                </div>
              ) : filteredMovies.length > 0 ? (
                filteredMovies.slice(0, 8).map((movie) => (
                  <div
                    key={movie.id}
                    className="search-result-item"
                    onClick={() => handleChooseFromList(movie)}
                  >
                    <span className="search-result-title">{movie.title}</span>
                    <span className="search-result-meta">
                      {movie.year} • {movie.era}
                    </span>
                  </div>
                ))
              ) : (
                <div className="search-empty-msg">
                  Movie is not available! Updated soon
                </div>
              )}
            </div>
          )}
        </div>

        <div className="nav-elements">
          <span onClick={() => navigate('/')}>Home</span>
          <span onClick={() => setShowDownloadNotice(true)}>Downloads</span>
          <span onClick={onOpenHistory}>History</span>
          <span onClick={onOpenProfile}>
            {user ? `Profile (${user.name || user.email || 'User'})` : 'Profile / Login'}
          </span>
          <span onClick={() => navigate('/faq')}>FAQ</span>
          {user && (
            <button
              type="button"
              className="nav-logout-btn"
              onClick={onLogout}
            >
              Logout
            </button>
          )}
        </div>
      </div>

      {showDownloadNotice && (
        <div
          className="knn-notice-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="knn-download-notice-title"
          onClick={() => setShowDownloadNotice(false)}
        >
          <div
            className="knn-notice-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="knn-auth-badge">DOWNLOADS</span>
            <h3 id="knn-download-notice-title">This feature is not available</h3>
            <p>
              Offline movie downloads are currently unavailable on KNN. Stream
              any Tamil movie directly online instead.
            </p>
            <button
              type="button"
              className="knn-auth-submit"
              onClick={() => setShowDownloadNotice(false)}
            >
              OK
            </button>
          </div>
        </div>
      )}
    </>
  );
}