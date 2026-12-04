const API_BASE =
  import.meta.env.VITE_BACKEND_URL || "http://localhost:9091/knn/api/users";

async function parseJsonSafe(res) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

export async function registerUser({ name, email, password }) {
  const res = await fetch(`${API_BASE}/saveRegisterUser`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });

  const data = await parseJsonSafe(res);

  if (!res.ok) {
    const err = new Error(data?.message || `Registration failed (${res.status})`);
    err.status = res.status;
    err.fieldErrors = data?.fieldErrors || null;
    throw err;
  }

  return data;
}

export async function loginUser({ email, password }) {
  const res = await fetch(`${API_BASE}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await parseJsonSafe(res);

  if (!res.ok) {
    const err = new Error(data?.message || `Login failed (${res.status})`);
    err.status = res.status;
    err.fieldErrors = data?.fieldErrors || null;
    throw err;
  }

  return data;
}