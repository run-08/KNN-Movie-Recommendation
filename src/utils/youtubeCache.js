import { fetchMovieFromYouTube } from "./fetchMovieFromYouTube";

const CACHE_KEY = "knn_yt_movie_cache_v1";
const TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

function readCacheStore() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeCacheStore(store) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(store));
  } catch (err) {
    // If localStorage is full, prune oldest entries and retry once
    try {
      const entries = Object.entries(store);
      entries.sort((a, b) => (a[1]?.cachedAt || 0) - (b[1]?.cachedAt || 0));
      const trimmed = Object.fromEntries(entries.slice(Math.floor(entries.length / 2)));
      localStorage.setItem(CACHE_KEY, JSON.stringify(trimmed));
    } catch {
      console.warn("Could not persist YouTube cache to localStorage:", err);
    }
  }
}

export function normalizeMovieKey(title, year) {
  return `${String(title || "").trim().toLowerCase()}__${year || ""}`;
}

export function extractThumbnailFromYt(details, preferHighRes = false) {
  if (!details) return null;

  const raw =
    (preferHighRes
      ? details.thumbnails?.maxres?.url ||
        details.thumbnails?.standard?.url ||
        details.thumbnails?.high?.url
      : details.thumbnails?.high?.url ||
        details.thumbnails?.medium?.url ||
        details.thumbnails?.default?.url) ||
    details.thumbnail ||
    details.poster ||
    details.image ||
    (details.videoId
      ? `https://i.ytimg.com/vi/${details.videoId}/${
          preferHighRes ? "maxresdefault" : "hqdefault"
        }.jpg`
      : null);

  return raw || null;
}

export function getCachedMovieYt(title, year) {
  const store = readCacheStore();
  const key = normalizeMovieKey(title, year);
  const entry = store[key];
  if (!entry) return null;

  if (Date.now() - (entry.cachedAt || 0) > TTL_MS) {
    delete store[key];
    writeCacheStore(store);
    return null;
  }
  return entry.data || null;
}

export function setCachedMovieYt(title, year, ytDetails) {
  if (!ytDetails) return;
  const store = readCacheStore();
  const key = normalizeMovieKey(title, year);
  store[key] = {
    cachedAt: Date.now(),
    data: ytDetails,
  };
  writeCacheStore(store);
}

export function clearMovieYtCache() {
  localStorage.removeItem(CACHE_KEY);
}

export async function getOrFetchMovieYt(title, year) {
  const cached = getCachedMovieYt(title, year);
  if (cached) return cached;

  const details = await fetchMovieFromYouTube(title, year);
  if (details) {
    setCachedMovieYt(title, year, details);
  }
  return details;
}

/**
 * Fetches YouTube details for a list of movies in small chunks
 * so quota usage stays controlled and UI updates progressively.
 */
export async function hydrateMoviesWithYtCache(
  movies,
  { batchSize = 5, delayMs = 250, onProgress } = {}
) {
  const resultsMap = {};
  const missing = [];

  for (const movie of movies) {
    const key = normalizeMovieKey(movie.title, movie.year);
    const cached = getCachedMovieYt(movie.title, movie.year);
    if (cached) {
      resultsMap[key] = cached;
    } else {
      missing.push(movie);
    }
  }

  if (onProgress && Object.keys(resultsMap).length > 0) {
    onProgress({ ...resultsMap });
  }

  for (let i = 0; i < missing.length; i += batchSize) {
    const chunk = missing.slice(i, i + batchSize);

    await Promise.all(
      chunk.map(async (movie) => {
        const key = normalizeMovieKey(movie.title, movie.year);
        try {
          const details = await fetchMovieFromYouTube(movie.title, movie.year);
          if (details) {
            setCachedMovieYt(movie.title, movie.year, details);
            resultsMap[key] = details;
          }
        } catch (err) {
          console.error(`YouTube fetch failed for ${movie.title}:`, err);
        }
      })
    );

    if (onProgress) {
      onProgress({ ...resultsMap });
    }

    if (i + batchSize < missing.length && delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  return resultsMap;
}