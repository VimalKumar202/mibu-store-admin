// admin/src/services/admin.api.js
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000/api";

export async function api(path, { method = "GET", token, body } = {}) {
  let res;

  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: body ? JSON.stringify(body) : undefined
    });
  } catch (e) {
    // ✅ Network / CORS / server down
    throw new Error("Network error: backend not reachable or CORS blocked");
  }

  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");

  if (!res.ok) {
    const err = isJson ? await res.json().catch(() => ({})) : await res.text().catch(() => "");
    throw new Error(err?.message || err || `Request failed (${res.status})`);
  }

  return isJson ? res.json() : res.text();
}