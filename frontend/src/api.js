const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function handle(res) {
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      if (body.detail) {
        detail = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);
      }
    } catch {
      /* ignore */
    }
    throw new ApiError(detail, res.status);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  get: (path) => fetch(`${API_BASE}${path}`).then(handle),
  post: (path, body) =>
    fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(handle),
  put: (path, body) =>
    fetch(`${API_BASE}${path}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(handle),
  delete: (path) => fetch(`${API_BASE}${path}`, { method: "DELETE" }).then(handle),
  upload: async (path, file) => {
    const fd = new FormData();
    fd.append("file", file);
    return fetch(`${API_BASE}${path}`, { method: "POST", body: fd }).then(handle);
  },
  blob: (path) => fetch(`${API_BASE}${path}`).then((r) => r.blob()),
};

export { API_BASE };
