# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

DevPilot is a RAG codebase assistant: a Spring Boot backend (`backend/`) indexes a user's GitHub
repos into pgvector and streams OpenAI answers over SSE to a Next.js client (`client/`).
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

Frontend (`cd client`):

```bash
npm install                    # node_modules is not checked in / not yet installed
npm run dev                    # http://localhost:3000
npm run build
npm run lint                   # bare `eslint`, flat config in eslint.config.mjs
```

Secrets go in `backend/src/main/resources/application-local.properties` (gitignored, imported via
`spring.config.import`) or as env vars — see `backend/.env.example`. All five are required and none
have defaults, so the app fails at startup if any is missing: `OPENAI_API_KEY`, `GITHUB_CLIENT_ID`,
`GITHUB_CLIENT_SECRET`, `TOKEN_ENCRYPTOR_PASSWORD`, `TOKEN_ENCRYPTOR_SALT` (hex). The last two feed
`CryptoConfig`'s `Encryptors.text` and are deliberately default-less so no usable key is ever
committed — don't add fallbacks. `client/.env.local` needs `NEXT_PUBLIC_API_URL`
(copy `client/.env.local.example`).

## Versions that differ from training data

These are intentional and pervasive — don't "fix" them back to older idioms.

- **Spring Boot 4.1 / Spring AI 2.0.** Starters are the granular Boot 4 ones:
  `spring-boot-starter-webmvc` (not `-web`), `-jackson`, `-flyway`, and split test starters
  (`-webmvc-test`, `-data-jpa-test`, `-security-test`, `-validation-test`).
- **Jackson 3**: imports are `tools.jackson.*` and the bean is `JsonMapper`, not
  `com.fasterxml.jackson...ObjectMapper` (see `service/ai/CitationMapper.java`).
- **Next.js 16**: `client/proxy.js` is the middleware file — it exports `proxy(request)` plus
  `config.matcher`, there is no `middleware.js`. `client/AGENTS.md` (imported by `client/CLAUDE.md`)
  requires reading `node_modules/next/dist/docs/` before writing Next.js code.
- **shadcn components are built on `@base-ui/react`, not Radix** (style `base-maia`, base color
  `mist`). Radix prop/anatomy assumptions will not compile. `components/ui/toast.jsx` exports an
  imperative `toast.add({ title, description, type })` / `toast.promise(...)`.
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
  1536 dims to match `text-embedding-3-small`, HNSW/cosine).
- Chat citations are stored as a JSON string in `chat_messages.citations` and round-tripped by
  `CitationMapper`. `CodeChunker` currently writes only `repoId`/`filePath`/`language`/`chunkIndex`,
  so `startLine`/`endLine` on citations are always null — adding line numbers means emitting them
  from the chunker.
- Tests: `BackendApplicationTests` is a deliberate placeholder. A real `@SpringBootTest` needs
  Postgres, OAuth secrets and an OpenAI key, so none exists yet.

## Frontend architecture

App Router with client-component pages; all server state goes through TanStack Query.

- **The client is plain JavaScript (`.js`/`.jsx`), not TypeScript** — no `tsconfig.json`, no
  `typescript`/`@types/*` dependencies. The `@/*` import alias is declared in `jsconfig.json`, and
  `components.json` has `"tsx": false` so `npx shadcn add` emits `.jsx`. Don't reintroduce `.ts`
  files; the owner works in JS.
- `lib/api.js` is the single HTTP layer: `api.*` methods over `apiFetch`, which always sends
  `credentials: "include"` (cross-origin cookie session) and throws `ApiError(status, message)`.
  The backend DTO shapes are documented as JSDoc `@typedef` blocks at the top of that file (editor
  autocomplete only, no runtime effect) — change them alongside the Java DTOs.
- `lib/query-keys.js` is the only place query keys are built; hooks in `hooks/` (`use-auth`,
  `use-repos`, `use-chat`) wrap queries/mutations and own cache writes.
- **Two cookies, by design.** The backend session cookie is HttpOnly and invisible to
  `proxy.js`, so `useCurrentUser` mirrors auth state into a readable `devpilot_auth=1` cookie via
  `setAuthCookie`; `proxy.js` gates `/dashboard` and `/chat` on that mirror and `RequireAuth`
  re-checks `/api/auth/me` client-side. Any new auth path must keep the mirror in sync.
- **SSE contract.** `lib/stream-chat.js` hand-parses the stream and handles exactly the event names
  `ChatStreamHandler` emits: `user_message`, `token`, `assistant_message`, `done` (token payloads are
  JSON-encoded strings). Adding an event means touching both sides.
- Indexing progress is polling-driven: `useRepos`/`useRepository` set `refetchInterval` only while a
  repo is `INDEXING` (2000ms; `useIndexStatus` 1500ms), and `getRepoProgress` derives the percentage.
- `useStreamChat` adds an optimistic `temp-${Date.now()}` user message, then replaces it when the
  `user_message` event lands and rolls it back on error; it keeps one `AbortController` for `stop()`.
- Chat is auto-bootstrapped: `ChatView` creates a session on first visit once the repo is `READY`,
  guarded by `autoCreateRef`. Session creation is rejected server-side unless the repo is `READY`.
