# DevPilot — client

React + Vite frontend for DevPilot, written in **plain JavaScript** (`.js`/`.jsx`).
It talks to the Spring Boot backend over REST, plus an SSE stream for chat.
See the [root README](../README.md) for backend setup and the full API.

## Run it

The backend must be running first (default `http://localhost:8080`).

```bash
npm install
cp .env.example .env.local     # VITE_API_URL, if the backend isn't on :8080
npm run dev                    # http://localhost:3000
```

```bash
npm run build     # production bundle into dist/
npm run preview   # serve the built bundle
npm run lint      # oxlint
```

## Why port 3000 is not negotiable

The backend defaults to `http://localhost:3000` for **both** the post-OAuth
redirect (`app.frontend-url`) and the CORS allow-list
(`app.cors.allowed-origins`). `vite.config.js` pins the dev server there with
`strictPort: true` — it fails loudly rather than silently moving to 3001 and
breaking sign-in. To use another port, change it in both places.

## Layout

| Path | What lives there |
|---|---|
| `src/routes/` | One file per page — landing, login, auth callback, dashboard, overview, settings, chat |
| `src/components/ui/` | Hand-rolled primitives: button, card, badge, toast, progress… |
| `src/components/chat/` | Message list, markdown renderer, citations, composer |
| `src/components/repos/` | Repository card, status badge, language dot |
| `src/hooks/` | TanStack Query wrappers: `use-auth`, `use-repos`, `use-chat` |
| `src/lib/api.js` | The only HTTP layer, plus JSDoc typedefs of every backend DTO |
| `src/lib/stream-chat.js` | Hand-written SSE parser for the chat stream |
| `src/index.css` | Design tokens (`@theme`), base styles, markdown + highlight.js theme |

## Things worth knowing

- **No TypeScript.** The `@/*` alias is declared twice on purpose: in
  `vite.config.js` (so the bundler resolves it) and in `jsconfig.json` (so the
  editor does). Backend response shapes are documented as JSDoc `@typedef`
  blocks in `src/lib/api.js`, which gives autocomplete without type-checking.
- **Every request sends `credentials: "include"`.** The session lives in the
  HttpOnly `DEVPILOT_SESSION` cookie, which is cross-origin from `:3000`.
- **Route protection is client-side.** A Vite SPA has no middleware, so
  `<RequireAuth>` asks `/api/auth/me` and redirects. It is a UX guard, not a
  security boundary — the backend authorises every request regardless.
- **Sign-in is a full page navigation**, not `fetch()`. The OAuth handshake has
  to happen top-level so GitHub can redirect back and the backend can set its
  cookie.
- **The SSE contract is four event names** — `user_message`, `token`,
  `assistant_message`, `done` — matching `ChatStreamHandler` on the backend.
  Adding one means changing both sides.
- **Indexing progress is polled**, not pushed: the hooks set `refetchInterval`
  only while a repo is `INDEXING`, and switch it off otherwise.
- **Signed-in routes are lazy-loaded.** Chat pulls in the markdown renderer and
  syntax highlighter, which would otherwise bloat the landing page.
