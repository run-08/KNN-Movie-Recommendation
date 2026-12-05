const HISTORY_BASE =
  import.meta.env.VITE_HISTORY_URL || "http://localhost:9091/knn/user/history";

async function parseJsonSafe(res) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}
function getLocalIsoDateTime(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(
    date.getSeconds()
  )}`;
}

export async function saveUserHistory({ id, email, movieTitle, dateTime }) {
  const payload = {
    ...(id != null ? { id } : {}),
    email: email.trim().toLowerCase(),
    movieTitle,
    dateTime: dateTime || getLocalIsoDateTime(),
  };

  const res = await fetch(`${HISTORY_BASE}/save`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(data?.message || `Failed to save history (${res.status})`);
  }
  return data;
}

export async function getAllUserHistory(email) {
  const url = `${HISTORY_BASE}/getAllUserHistory?email=${encodeURIComponent(
    email.trim().toLowerCase()
  )}`;
  const res = await fetch(url);
  const data = await parseJsonSafe(res);

  if (!res.ok) {
    throw new Error(data?.message || `Failed to load history (${res.status})`);
  }
  return Array.isArray(data) ? data : [];
}