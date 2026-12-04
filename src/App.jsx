import { useState } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import LatestMovies from './components/LatestMovies';
import WatchMoviePage from './Pages/WatchMoviePage';
import AuthPage, { getSavedUserSession } from './Pages/AuthPage';
import ProfilePage from './Pages/ProfilePage';
import HistoryPage from './Pages/HistoryPage';
import { fetchMovieFromYouTube } from './utils/fetchMovieFromYouTube';
import { saveUserHistory, saveLocalHistory } from './services/HistoryService';

function AppContent() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => getSavedUserSession());

  const handleSelectMovie = async (movie) => {
    saveLocalHistory(movie.title);
    if (user?.email) {
      saveUserHistory({
        email: user.email,
        movieTitle: movie.title,
      }).catch((err) => console.error('History save error:', err));
    }

    try {
      const ytDetails = await fetchMovieFromYouTube(movie.title, movie.year);
      navigate(`/watch/${movie.id}`, { state: { movie, ytDetails } });
    } catch (err) {
      console.error(err);
      navigate(`/watch/${movie.id}`, { state: { movie, ytDetails: null } });
    }
  };

  const handleOpenProfile = () => {
    navigate(user ? '/profile' : '/auth');
  };

  const handleOpenHistory = () => {
    navigate('/history');
  };

  const handleLogout = () => {
    localStorage.removeItem('knn_user_session_v1');
    setUser(null);
    navigate('/');
  };

  return (
    <>
      <Navbar
        onSelectMovie={handleSelectMovie}
        user={user}
        onOpenProfile={handleOpenProfile}
        onOpenHistory={handleOpenHistory}
        onLogout={handleLogout}
      />
      <Routes>
        <Route
          path="/"
          element={<LatestMovies onSelectMovie={handleSelectMovie} />}
        />
        <Route path="/watch/:id" element={<WatchMoviePage />} />
        <Route
          path="/auth"
          element={
            <AuthPage
              initialMode="login"
              onAuthSuccess={(session) => {
                setUser(session);
                navigate('/');
              }}
              onBack={() => navigate('/')}
            />
          }
        />
        <Route
          path="/profile"
          element={
            <ProfilePage
              user={user}
              onLogout={handleLogout}
              onBack={() => navigate('/')}
            />
          }
        />
        <Route
          path="/history"
          element={
            <HistoryPage
              user={user}
              onSelectMovie={handleSelectMovie}
              onBack={() => navigate('/')}
            />
          }
        />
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