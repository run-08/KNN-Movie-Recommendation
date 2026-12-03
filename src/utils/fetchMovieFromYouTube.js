export async function fetchMovieFromYouTube(movieTitle, year = "") {
  const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error("Missing VITE_YOUTUBE_API_KEY");
  }

  const query = encodeURIComponent(`${movieTitle} ${year} Tamil`.trim());
  const url =
    `https://www.googleapis.com/youtube/v3/search` +
    `?part=snippet` +
    `&q=${query}` +
    `&type=video` +
    `&videoEmbeddable=true` +
    `&maxResults=1` +
    `&key=${apiKey}`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`YouTube request failed: ${res.status}`);
  }

  const data = await res.json();
  const item = data.items?.[0];
  if (!item?.id?.videoId) {
    return null;
  }

  const videoId = item.id.videoId;
  const snippet = item.snippet;

  return {
    videoId,
    embedUrl: `https://www.youtube.com/embed/${videoId}`,
    title: snippet.title,
    description: snippet.description,
    channelTitle: snippet.channelTitle,
    publishedAt: snippet.publishedAt,
    thumbnail:
      snippet.thumbnails?.high?.url ||
      snippet.thumbnails?.medium?.url ||
      snippet.thumbnails?.default?.url,
  };
}