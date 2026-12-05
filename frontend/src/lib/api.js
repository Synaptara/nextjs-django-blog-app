const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

const TOKEN_STORAGE_KEY = "blog_app_tokens";

export class ApiError extends Error {
  constructor(message, { status = 500, code = "API_ERROR", details = {} } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function getStoredTokens() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(TOKEN_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredTokens(tokens) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens));
}

export function clearStoredTokens() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
}

let refreshPromise = null;

async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const tokens = getStoredTokens();
    if (!tokens?.refresh) {
      clearStoredTokens();
      return null;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh: tokens.refresh }),
      });

      if (!response.ok) {
        clearStoredTokens();
        return null;
      }

      const data = await response.json();
      const updated = { ...tokens, access: data.access };
      setStoredTokens(updated);
      return updated.access;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function apiRequest(endpoint, options = {}) {
  const { method = "GET", body, auth = true, retry = true } = options;
  const headers = {};

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (auth) {
    const tokens = getStoredTokens();
    if (tokens?.access) {
      headers["Authorization"] = `Bearer ${tokens.access}`;
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      "Unable to reach the server. Please check that the backend is running.",
      { status: 0, code: "NETWORK_ERROR" }
    );
  }

  // If access token expired, try refreshing once and retry the request
  if (
    response.status === 401 &&
    auth &&
    retry &&
    !endpoint.startsWith("/auth/login") &&
    !endpoint.startsWith("/auth/register") &&
    !endpoint.startsWith("/auth/refresh")
  ) {
    const newAccess = await refreshAccessToken();
    if (newAccess) {
      return apiRequest(endpoint, { ...options, retry: false });
    }
  }

  if (response.status === 204) {
    return null;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const err = data?.error || {};
    throw new ApiError(
      err.message || `Request failed with status ${response.status}.`,
      {
        status: response.status,
        code: err.code || "API_ERROR",
        details: err.details || {},
      }
    );
  }

  return data;
}

export const authApi = {
  register: (payload) =>
    apiRequest("/auth/register/", { method: "POST", body: payload, auth: false }),
  login: (payload) =>
    apiRequest("/auth/login/", { method: "POST", body: payload, auth: false }),
  logout: (refresh) =>
    apiRequest("/auth/logout/", { method: "POST", body: { refresh } }),
  me: () => apiRequest("/auth/me/"),
};

export const blogsApi = {
  list: ({ page = 1, search = "", mine = false } = {}) => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    if (search.trim()) params.set("search", search.trim());
    if (mine) params.set("mine", "true");
    return apiRequest(`/blogs/?${params.toString()}`);
  },
  get: (id) => apiRequest(`/blogs/${id}/`),
  create: (payload) =>
    apiRequest("/blogs/", { method: "POST", body: payload }),
  update: (id, payload) =>
    apiRequest(`/blogs/${id}/`, { method: "PUT", body: payload }),
  remove: (id) =>
    apiRequest(`/blogs/${id}/`, { method: "DELETE" }),
};
