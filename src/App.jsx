import { useState } from 'react';
import Navbar from './components/Navbar';
import LatestMovies from './components/LatestMovies';
import { fetchMovieFromYouTube } from './utils/fetchMovieFromYouTube';

export default function App() {
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [ytDetails, setYtDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSelectMovie = async (movie) => {
    setSelectedMovie(movie);
    setYtDetails(null);
    setError('');
    setLoading(true);

    try {
      const details = await fetchMovieFromYouTube(movie.title, movie.year);
      if (!details) {
        setError('No embeddable YouTube video found for this movie.');
      } else {
        setYtDetails(details);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch details from YouTube');
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    setSelectedMovie(null);
    setYtDetails(null);
    setError('');
  };

  return (
    <>
      <Navbar onSelectMovie={handleSelectMovie} />

      <LatestMovies
        selectedMovie={selectedMovie}
        ytDetails={ytDetails}
        loading={loading}
        error={error}
        onSelectMovie={handleSelectMovie}
        onCloseModal={closeModal}
      />
    </>
  );
}