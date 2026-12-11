/**
 * The only place that talks HTTP to the DevPilot backend.
 *
 * The @typedef blocks are plain JSDoc comments — they do nothing at runtime
 * but give you autocomplete in VS Code. They mirror the Java DTOs in
 * backend/src/main/java/devPilot/backend/dto, so change both together.
 *
 * @typedef {"PENDING" | "INDEXING" | "READY" | "FAILED"} IndexStatus
 *
 * @typedef {Object} User
 * @property {string} id
 * @property {number} githubId
 * @property {string} githubUsername
 * @property {string} displayName
 * @property {string | null} avatarUrl
 *
 * @typedef {Object} Repository
 * @property {string} id
 * @property {number} githubRepoId
 * @property {string} owner
 * @property {string} name
 * @property {string} fullName
 * @property {boolean} isPrivate
 * @property {string} defaultBranch
 * @property {string | null} language
 * @property {string | null} htmlUrl
 * @property {string | null} description
 * @property {IndexStatus} indexStatus
 * @property {string | null} indexedAt
 * @property {number} chunkCount
 * @property {number} filesTotal
 * @property {number} filesProcessed
 * @property {string | null} errorMessage
 *
 * @typedef {Object} IndexStatusResponse
 * @property {string} repositoryId
 * @property {IndexStatus} indexStatus
 * @property {number} filesTotal
 * @property {number} filesProcessed
 * @property {number} chunkCount
 * @property {string | null} indexedAt
 * @property {string | null} errorMessage
 *
 * @typedef {Object} ChatSession
 * @property {string} id
 * @property {string} repositoryId
 * @property {string} title
 * @property {string} createdAt
 *
 * @typedef {Object} Citation
 * @property {string} filePath
 * @property {number | null} startLine
 * @property {number | null} endLine
 * @property {string | null} language
 *
 * @typedef {Object} ChatMessage
 * @property {string} id
 * @property {"USER" | "ASSISTANT"} role
 * @property {string} content
 * @property {Citation[]} citations
 * @property {string} createdAt
 */

/** Thrown for any non-2xx response, carrying the backend's message. */
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getApiBaseUrl() {
  return import.meta.env.VITE_API_URL ?? "http://localhost:8080";
}

/** Full-page navigation target that starts the GitHub OAuth dance. */
export function getGitHubLoginUrl() {
  return `${getApiBaseUrl()}/oauth2/authorization/github`;
}

/** GlobalExceptionHandler returns {status, error, message, timestamp}. */
export async function parseError(res) {
  try {
    const data = await res.json();
    return data.message ?? data.error ?? res.statusText;
  } catch {
    return res.statusText || "Request failed";
  }
}

/**
 * `credentials: "include"` is mandatory on every call — the session lives in
 * the HttpOnly DEVPILOT_SESSION cookie, which is cross-origin from :3000.
 */
export async function apiFetch(path, init) {
  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });

  if (!res.ok) throw new ApiError(res.status, await parseError(res));
  if (res.status === 204) return undefined;
  return res.json();
}

export const api = {
  /** @returns {Promise<User>} */
  me: () => apiFetch("/api/auth/me"),
  logout: () => apiFetch("/api/auth/logout", { method: "POST" }),

  /** @returns {Promise<Repository[]>} refresh=true re-syncs from GitHub first */
  listRepos: (refresh = false) => apiFetch(`/api/repos?refresh=${refresh}`),
  /** @returns {Promise<Repository>} */
  getRepo: (id) => apiFetch(`/api/repos/${id}`),
  /** @returns {Promise<Repository>} 202 Accepted — indexing runs async */
  startIndex: (id) => apiFetch(`/api/repos/${id}/index`, { method: "POST" }),
  /** @returns {Promise<IndexStatusResponse>} */
  indexStatus: (id) => apiFetch(`/api/repos/${id}/status`),

  /** @returns {Promise<ChatSession>} rejected unless the repo is READY */
  createSession: (repositoryId, title) =>
    apiFetch("/api/chat/sessions", {
      method: "POST",
      body: JSON.stringify({ repositoryId, title }),
    }),
  /** @returns {Promise<ChatSession[]>} */
  listSessions: (repositoryId) =>
    apiFetch(`/api/chat/sessions?repositoryId=${encodeURIComponent(repositoryId)}`),
  /** @returns {Promise<ChatMessage[]>} */
  getMessages: (sessionId) => apiFetch(`/api/chat/sessions/${sessionId}`),
};
