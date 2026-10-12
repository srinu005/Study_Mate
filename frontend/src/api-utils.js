export function makeApiUrl(base, path) {
  return `${base.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
}

export function buildHeaders(token = "", extra = {}) {
  const headers = {"Content-Type": "application/json", ...extra};
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export async function parseApiError(response) {
  if (!response || response.ok) return null;
  try {
    const data = await response.json();
    const d = data?.detail;
    if (Array.isArray(d)) {
      const msgs = d.map(x => (x?.msg || "").replace(/^Value error, /, "")).filter(Boolean);
      if (msgs.length) return msgs.join(". ");
    }
    return (typeof d === "string" && d) || data?.message || `Request failed (${response.status})`;
  } catch {
    return `Request failed (${response.status})`;
  }
}
