/**
 * HTTP layer for the DevPilot backend.
 *
 * The @typedef blocks below are plain JSDoc comments, not TypeScript — they are
 * ignored at runtime but give you autocomplete and inline docs in VS Code.
 * They mirror the backend DTOs, so change both together.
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

export class ApiError extends Error {
  status;
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
}
export function getGitHubLoginUrl() {
  return `${getApiBaseUrl()}/oauth2/authorization/github`;
}
async function parseError(res) {
  try {
    const data = await res.json();
    return data.message ?? data.error ?? res.statusText;
  } catch {
    return res.statusText || "Request failed";
  }
}
export async function apiFetch(path, init) {
  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    throw new ApiError(res.status, await parseError(res));
  }
  if (res.status === 204) {
    return undefined;
  }
  return res.json();
}
export const api = {
  me: () => apiFetch("/api/auth/me"),
  logout: () =>
    apiFetch("/api/auth/logout", {
      method: "POST",
    }),
  listRepos: (refresh = true) => apiFetch(`/api/repos?refresh=${refresh}`),
  getRepo: (id) => apiFetch(`/api/repos/${id}`),
  startIndex: (id) =>
    apiFetch(`/api/repos/${id}/index`, {
      method: "POST",
    }),
  indexStatus: (id) => apiFetch(`/api/repos/${id}/status`),
  createSession: (repositoryId, title) =>
    apiFetch("/api/chat/sessions", {
      method: "POST",
      body: JSON.stringify({
        repositoryId,
        title,
      }),
    }),
  listSessions: (repositoryId) =>
    apiFetch(
      `/api/chat/sessions?repositoryId=${encodeURIComponent(repositoryId)}`,
    ),
  getMessages: (sessionId) => apiFetch(`/api/chat/sessions/${sessionId}`),
};
