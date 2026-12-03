import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import LatestMovies from './components/LatestMovies';
import WatchMoviePage from './Pages/WatchMoviePage';
import { fetchMovieFromYouTube } from './utils/fetchMovieFromYouTube';

function AppContent() {
  const navigate = useNavigate();

  const handleSelectMovie = async (movie) => {
    try {
      const ytDetails = await fetchMovieFromYouTube(movie.title, movie.year);
      navigate(`/watch/${movie.id}`, { state: { movie, ytDetails } });
    } catch (err) {
      console.error(err);
      navigate(`/watch/${movie.id}`, { state: { movie, ytDetails: null } });
    }
  };

  return (
    <>
      <Navbar onSelectMovie={handleSelectMovie} />
      <Routes>
        <Route
          path="/"
          element={<LatestMovies onSelectMovie={handleSelectMovie} />}
        />
        <Route path="/watch/:id" element={<WatchMoviePage />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}