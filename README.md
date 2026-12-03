# KNN Movie Recommendation — Front End

A responsive Tamil-focused movie browsing and streaming web application built with **React (Vite)** and **YouTube Data API v3**. It combines a featured hero banner, a curated 100-movie Tamil dataset with live navbar filtering, lazy YouTube metadata/duration resolution, and a dedicated embedded video player page.

---

## Current Features

- **Featured Hero Banner & Trending Grid:** Auto-rotating carousel showcasing featured titles (*Ramayana*, *Dhurandhar*, *Jailer 2*, *OM*, *Baththa*) with backdrop blur, carousel dots, navigation arrows, and a responsive trending card grid.
- **100-Movie Tamil Dataset (`moviesData.js`):** Curated Tamil catalog spanning the 1990s to the present, tagged with release years, eras, and multi-attribute ratings (`love`, `comedy`, `melody`, `thriller`, `action` on a `0.0–1.0` scale) prepared for backend KNN similarity recommendations.
- **Instant Local Search (`Navbar.jsx`):** Live search bar in the sticky navigation bar that filters the 100-movie dataset client-side with zero API cost, displaying `"Movie is not available! Updated soon"` for unmatched queries.
- **Smart Lazy YouTube Fetcher (`youtubeMovieFetcher.js`):**
  - Queries **YouTube Data API v3** (`search.list` + `videos.list`) only when a user selects a valid movie from the banner, grid, or search dropdown.
  - Filters out lyrical tracks, audio uploads, and jukeboxes while using ISO 8601 duration parsing (`contentDetails.duration`) to prioritize full-length Tamil films (`>= 75 mins`) and fall back cleanly to official trailers or scenes.
- **Dedicated Watch Page (`WatchMoviePage.jsx`):** Navigates via React Router (`/watch/:id`) to play embeddable YouTube videos in a responsive 16:9 `<iframe>` alongside video title, channel info, thumbnail, and description.

---

## Tech Stack

- **Frontend:** React, Vite, React Router (`react-router-dom`), CSS3
- **External API:** Google Cloud — YouTube Data API v3 (`search.list` & `videos.list`)
- **Planned Backend Integration:** Spring Boot microservice handling K-Nearest Neighbors (KNN) movie recommendations using the 5-dimensional trait vectors in `moviesData.js`

---

## Project Structure

```text
KNN Movie Recommendation Front End/
├── public/
├── src/
│   ├── assets/                 # Local hero banner artwork
│   ├── components/
│   │   ├── Navbar.jsx          # Sticky navbar with live 100-movie search dropdown
│   │   └── LatestMovies.jsx    # Hero banner carousel & trending movie grid
│   ├── data/
│   │   └── moviesData.js       # 100 Tamil movies dataset with trait ratings
│   ├── pages/
│   │   └── WatchMoviePage.jsx  # Dedicated /watch/:id YouTube embed player page
│   ├── utils/
│   │   └── youtubeMovieFetcher.js  # YouTube Data API v3 search + duration filter
│   ├── App.jsx                 # Route definitions & movie selection handler
│   ├── index.css               # Global, navbar, banner, grid & watch page styles
│   └── main.jsx                # React entry point
├── .gitignore
├── index.html
├── package.json
└── vite.config.js