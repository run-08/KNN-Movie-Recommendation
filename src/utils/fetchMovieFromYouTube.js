// Helper: converts YouTube ISO 8601 duration (e.g. "PT2H18M40S") into total seconds
function parseDurationSeconds(iso = "") {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const hours = parseInt(match[1] || "0", 10);
  const mins = parseInt(match[2] || "0", 10);
  const secs = parseInt(match[3] || "0", 10);
  return hours * 3600 + mins * 60 + secs;
}

const BANNED_SONG_WORDS = [
  "song",
  "songs",
  "lyrical",
  "title track",
  "jukebox",
  "audio",
  "bgm",
  "video song",
  "full video song",
];

function isSongTitle(title = "") {
  const lower = title.toLowerCase();
  return BANNED_SONG_WORDS.some((word) => lower.includes(word));
}

export async function fetchMovieFromYouTube(movieTitle, year = "") {
  const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error("Missing VITE_YOUTUBE_API_KEY");
  }

  // 1. Search specifically for full movie + trailer candidates (up to 10 results)
  const query = encodeURIComponent(`${movieTitle} ${year} Tamil full movie`.trim());
  const searchUrl =
    `https://www.googleapis.com/youtube/v3/search` +
    `?part=snippet` +
    `&q=${query}` +
    `&type=video` +
    `&videoEmbeddable=true` +
    `&relevanceLanguage=ta` +
    `&regionCode=IN` +
    `&maxResults=10` +
    `&key=${apiKey}`;

  const searchRes = await fetch(searchUrl);
  if (!searchRes.ok) {
    throw new Error(`YouTube search failed: ${searchRes.status}`);
  }

  const searchData = await searchRes.json();
  const candidates = (searchData.items || []).filter(
    (item) => item.id?.videoId && !isSongTitle(item.snippet?.title)
  );

  if (candidates.length === 0) {
    return null;
  }

  // 2. Fetch real video durations via videos.list (costs only 1 quota unit)
  const ids = candidates.map((c) => c.id.videoId).join(",");
  const detailsUrl =
    `https://www.googleapis.com/youtube/v3/videos` +
    `?part=snippet,contentDetails` +
    `&id=${ids}` +
    `&key=${apiKey}`;

  const detailsRes = await fetch(detailsUrl);
  const detailsData = detailsRes.ok ? await detailsRes.json() : { items: [] };
  const videos = detailsData.items || [];

  // 3. Pick a genuine full movie (>= 75 minutes = 4500s) first; otherwise pick trailer/scene
  const fullMovie = videos.find(
    (v) =>
      !isSongTitle(v.snippet?.title) &&
      parseDurationSeconds(v.contentDetails?.duration) >= 4500
  );

  const chosen =
    fullMovie ||
    videos.find((v) => !isSongTitle(v.snippet?.title)) ||
    candidates[0];

  const videoId = chosen.id?.videoId || chosen.id;
  const snippet = chosen.snippet;

  return {
    videoId,
    embedUrl: `https://www.youtube.com/embed/${videoId}`,
    title: snippet.title,
    description: snippet.description,
    channelTitle: snippet.channelTitle,
    publishedAt: snippet.publishedAt,
    isFullMovie: Boolean(fullMovie),
    thumbnail:
      snippet.thumbnails?.high?.url ||
      snippet.thumbnails?.medium?.url ||
      snippet.thumbnails?.default?.url,
  };
}