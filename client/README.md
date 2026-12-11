# DevPilot — client

Next.js 16 frontend for DevPilot, written in **plain JavaScript** (`.js`/`.jsx`) — no TypeScript. It talks to the Spring Boot backend over REST plus an SSE
stream for chat. See the [root README](../README.md) for full setup, architecture and the API.

## Run it

The backend must be running first (default `http://localhost:8080`).

```bash
npm install
cp .env.local.example .env.local   # set NEXT_PUBLIC_API_URL if the backend isn't on :8080
npm run dev                        # http://localhost:3000
```

Other scripts:

```bash
npm run build
npm run start   # serve the production build
npm run lint
```

## Layout

| Path | What lives there |
|---|---|
| `app/` | App Router pages — `login`, `auth/callback`, `dashboard/*`, `chat/[repoId]` |
| `components/ui/` | shadcn components, built on `@base-ui/react` (not Radix) |
| `components/chat/`, `components/dashboard/` | Feature components |
| `hooks/` | TanStack Query wrappers: `use-auth`, `use-repos`, `use-chat` |
| `lib/api.js` | The only HTTP layer — `api.*` methods over `apiFetch`, plus JSDoc typedefs |
| `lib/stream-chat.js` | SSE parser for the chat stream |
| `proxy.js` | Route protection (Next.js 16's middleware file) |

## Things that will surprise you

- **No TypeScript.** There's no `tsconfig.json`; the `@/*` import alias lives in `jsconfig.json`.
  `components.json` sets `"tsx": false`, so `npx shadcn add <name>` generates `.jsx`. The backend
  response shapes are documented as JSDoc `@typedef` blocks in `lib/api.js`, which gives you
  autocomplete in VS Code without any type-checking.

- **`proxy.js` is the middleware file.** Next.js 16 renamed it; it exports `proxy(request)` and
  `config.matcher`. There is no `middleware.js`.
- **UI primitives are `@base-ui/react`, not Radix.** Radix prop and anatomy assumptions won't compile.
- **Auth uses two cookies.** The backend session cookie is HttpOnly and invisible to `proxy.js`, so
  `useCurrentUser` mirrors auth state into a readable `devpilot_auth=1` cookie. Keep them in sync.
- **Every request needs credentials.** `apiFetch` always sends `credentials: "include"` because the
  session cookie is cross-origin.
- **Indexing progress is polled**, not pushed — hooks set `refetchInterval` only while a repo is
  `INDEXING`.

Per `AGENTS.md`, read `node_modules/next/dist/docs/` before writing Next.js code — this version has
breaking changes from what most docs and models assume.
