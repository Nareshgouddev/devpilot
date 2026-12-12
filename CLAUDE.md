# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

DevPilot is a RAG codebase assistant: a Spring Boot backend (`backend/`) indexes a user's GitHub
repos into pgvector and streams Gemini answers over SSE to a React client (`client/`).
`README.md` covers setup, env vars and the full REST surface — read it for anything not below.

## Commands

Postgres must be running before the backend starts (it fails with `Unable to determine Dialect` otherwise):

```bash
docker compose up -d           # pgvector/pg16 on host port 5433, db "devpilot"
```

Backend (`cd backend`, use `mvnw.cmd` on Windows):

```bash
./mvnw spring-boot:run                              # http://localhost:8080
./mvnw compile
./mvnw test
./mvnw test -Dtest=BackendApplicationTests#placeholder   # single test
```

Frontend (`cd client`) — React + Vite, plain JavaScript:

```bash
npm install
npm run dev       # http://localhost:3000 (strictPort — see below)
npm run build
npm run preview
npm run lint      # oxlint
```

Secrets go in `backend/src/main/resources/application-local.properties` (gitignored, imported via
`spring.config.import`) or as env vars — see `backend/.env.example`. All five are required and none
have defaults, so the app fails at startup if any is missing: `GEMINI_API_KEY`, `GITHUB_CLIENT_ID`,
`GITHUB_CLIENT_SECRET`, `TOKEN_ENCRYPTOR_PASSWORD`, `TOKEN_ENCRYPTOR_SALT` (hex). The last two feed
`CryptoConfig`'s `Encryptors.text` and are deliberately default-less so no usable key is ever
committed — don't add fallbacks. `client/.env.local` needs `VITE_API_URL` (copy `client/.env.example`).

## Versions that differ from training data

These are intentional and pervasive — don't "fix" them back to older idioms.

- **The AI provider is Google Gemini via AI Studio, not OpenAI.** Starters are
  `spring-ai-starter-model-google-genai` (chat) and `-google-genai-embedding`; properties live
  under `spring.ai.google.genai.*`. No Java code names a provider — everything uses Spring AI's
  generic `ChatModel` / `EmbeddingModel` / `VectorStore`, so swapping providers is config-only.
- **Spring Boot 4.1 / Spring AI 2.0.** Starters are the granular Boot 4 ones:
  `spring-boot-starter-webmvc` (not `-web`), `-jackson`, `-flyway`, and split test starters
  (`-webmvc-test`, `-data-jpa-test`, `-security-test`, `-validation-test`).
- **Jackson 3**: imports are `tools.jackson.*` and the bean is `JsonMapper`, not
  `com.fasterxml.jackson...ObjectMapper` (see `service/ai/CitationMapper.java`).
- **The client is a React SPA on Vite — not Next.js.** There is no server, no file-system routing
  and no middleware: routes are declared in `src/App.jsx` with React Router, and `<RequireAuth>`
  guards private ones in the browser.
- **Tailwind CSS 4** via `@tailwindcss/vite`. No `tailwind.config.js` — tokens are declared with
  `@theme` at the top of `src/index.css`, which is also where the markdown and highlight.js
  styling lives.
- UI primitives in `src/components/ui/` are hand-written, not shadcn: no Radix, no Base UI.
- Java 17 source level, Lombok wired through explicit `annotationProcessorPaths` executions in
  `pom.xml`; `@RequiredArgsConstructor` + field injection is the constructor-injection convention.

## Backend architecture

Layering is `controller → service → repository`, with `CurrentUser.require()` resolving the
authenticated `AppUserPrincipal` at the top of every controller method (no `@AuthenticationPrincipal`).
Every service read is scoped by `userId` (`requireOwned`, `findByIdAndUserId`) — preserve that when
adding endpoints. `GlobalExceptionHandler` maps `NotFoundException` / `BadRequestException` /
`UnauthorizedException` to a `{status, error, message, timestamp}` body the client parses in
`lib/api.js#parseError`.

**Auth.** `GitHubOAuth2UserService` is both the OAuth2 user-info hook *and* the persistence step: it
upserts the `users` row and returns `AppUserPrincipal`. GitHub access tokens are encrypted at rest
with `Encryptors.text` (`CryptoConfig`) and only ever handed out via
`UserService.decryptAccessToken`. Session cookie is `DEVPILOT_SESSION` (HttpOnly, SameSite=Lax);
CSRF is disabled for the SPA-plus-cookie pattern. On success Spring redirects to
`${app.frontend-url}/auth/callback`.

**Indexing** (`service/indexing/`) is fire-and-forget: `RepoController` calls
`startIndexing` (transactional status flip to `INDEXING`) and then `indexAsync`, which runs on the
`indexingExecutor` pool from `AppConfig`. `doIndex` does GitHub tree → `CodeFileFilter.isEligible`
→ `GitHubApiClient.getFileContent` → `CodeChunker.chunkFile` → `vectorStore.add` in batches of 32,
writing progress every 5 files. There is no realtime push: the client polls `/api/repos/{id}/status`.
Note that `updateProgress`/`markReady`/`markFailed` are `@Transactional` but called via
self-invocation from `doIndex`, so the proxy is bypassed — each `save` commits on its own.

**RAG** (`service/ai/`, see its `package-info.java`) is three steps orchestrated by
`ChatService.streamReply`: `CodeContextRetriever` similarity-searches pgvector filtered to one repo,
`ChatPromptBuilder` builds the system/user prompts, `ChatStreamHandler` streams via
`ChatClient` → `SseEmitter`. Retrieval knobs (`TOP_K_CHUNKS`, `STREAM_TIMEOUT_MS`,
`METADATA_REPO_ID`) live in `RagSettings` — put new ones there.

Cross-cutting invariants:

- **Repo isolation in the vector store is metadata-only.** Every document carries a `repoId`
  metadata key and every search/delete filters on it. The key name must stay identical in
  `RagSettings.METADATA_REPO_ID`, `CodeChunker` and `CodeContextRetriever`; re-indexing deletes by
  that filter first.
- **Flyway owns the schema.** `spring.jpa.hibernate.ddl-auto=validate`, so any entity change needs a
  matching `V{n}__*.sql` in `backend/src/main/resources/db/migration/` or the app won't boot. The
  `vector_store` table is the exception — Spring AI creates it (`initialize-schema=true`,
  1536 dims, HNSW/cosine). **1536 is not arbitrary**: `gemini-embedding-001` defaults to 3072 and
  pgvector cannot HNSW-index past 2000, so the embedding model is explicitly asked for 1536 via
  `spring.ai.google.genai.embedding.text.options.dimensions`. Changing the embedding model or its
  dimensions means `DROP TABLE vector_store` and re-indexing every repo — old vectors are not
  comparable to new ones, and queries would silently return nonsense rather than fail.
- Chat citations are stored as a JSON string in `chat_messages.citations` and round-tripped by
  `CitationMapper`. `CodeChunker` currently writes only `repoId`/`filePath`/`language`/`chunkIndex`,
  so `startLine`/`endLine` on citations are always null — adding line numbers means emitting them
  from the chunker.
- Tests: `BackendApplicationTests` is a deliberate placeholder. A real `@SpringBootTest` needs
  Postgres, OAuth secrets and a Gemini key, so none exists yet.

## Frontend architecture

React 19 + Vite SPA in plain JavaScript (`.js`/`.jsx`). All server state goes through TanStack
Query; there is no other state library.

- **Port 3000 is load-bearing.** The backend's `app.frontend-url` (OAuth redirect target) and
  `app.cors.allowed-origins` both point at `http://localhost:3000`, so `vite.config.js` pins it
  with `strictPort: true`. Changing it means changing both backend properties too.
- **The `@/*` alias is declared twice**, deliberately: in `vite.config.js` so the bundler resolves
  it, and in `jsconfig.json` so the editor does. Update both.
- `src/lib/api.js` is the single HTTP layer: `api.*` methods over `apiFetch`, which always sends
  `credentials: "include"` and throws `ApiError(status, message)`. Backend DTO shapes are JSDoc
  `@typedef` blocks at the top of that file — change them alongside the Java records.
- `src/lib/query-keys.js` is the only place query keys are built; the hooks in `src/hooks/`
  (`use-auth`, `use-repos`, `use-chat`) wrap queries/mutations and own all cache writes.
- **Auth is a single cookie now.** The backend's HttpOnly `DEVPILOT_SESSION` is the only source of
  truth; `<RequireAuth>` calls `/api/auth/me` and redirects on 401. There is no mirrored
  client-readable cookie (the old Next.js middleware needed one — this does not). A 401 from
  `useCurrentUser` resolves to `null` rather than throwing, so guards can redirect calmly.
- **Sign-in must be a full page navigation** (`window.location.href = getGitHubLoginUrl()`), never
  `fetch` — the OAuth handshake needs a top-level context for GitHub to redirect back and for the
  backend to set its cookie. `/auth/callback` then clears the cached `null` user before re-asking.
- **SSE contract.** `src/lib/stream-chat.js` hand-parses the stream (EventSource can't POST a body)
  and handles exactly the four names `ChatStreamHandler` emits: `user_message`, `token`,
  `assistant_message`, `done`. Token payloads are JSON-encoded strings. Frames can split across
  network chunks, so the buffer logic matters; `onDone` is guarded to fire exactly once.
- Indexing progress is polling-driven: `useRepos`/`useRepository` set `refetchInterval` only while
  a repo is `INDEXING` (2000ms; `useIndexStatus` 1500ms), and `indexProgress()` derives the percent.
- `useStreamChat` adds an optimistic `temp-${Date.now()}` user message, swaps it for the real one on
  `user_message`, rolls it back on error, and keeps one `AbortController` for `stop()`.
- Chat self-bootstraps: `ChatRoute` creates the first session once the repo is `READY`, guarded by a
  `bootstrapped` ref. The backend rejects session creation unless the repo is `READY`.
- Signed-in routes are `React.lazy` chunks — chat alone carries the markdown renderer and syntax
  highlighter, which roughly halves the initial bundle by staying out of it.
