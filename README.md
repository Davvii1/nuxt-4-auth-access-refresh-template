# Nuxt 4 Auth Template (Access + Refresh + useAuthFetch)

This template bootstraps a Nuxt 4 app with token-based auth already wired:

- Access token stored in `useState('access_token')`
- Refresh token stored in a cookie `refresh_token`
- A `$api` plugin that attaches `Authorization: Bearer <access>` and transparently refreshes on 401
- A `useAuthFetch` composable that routes all `useFetch` calls through `$api`
- An example login page using `@nuxt/ui` that calls `/users/sessions` and then uses `useAuthFetch` for authenticated requests


## How it works

- Plugin: `app/plugins/api.ts`
  - Creates `$api = $fetch.create({ baseURL: public.apiBase })`
  - `onRequest` adds `Authorization` if `access_token` exists
  - `onResponseError` intercepts 401, calls `refreshAccessToken()` (POST `/users/refresh_token` with `refresh_token`), updates tokens, and retries the original request

- Composable: `app/composables/useAuthFetch.ts`
  - Thin wrapper over `useFetch` that injects `$api` so all requests use the plugin’s behavior

- Example page: `app/pages/index.vue`
  - Submits credentials to `POST /users/sessions`
  - On success, sets `refresh_token` cookie and `access_token` state
  - Demonstrates calling `useAuthFetch('/clients')` for an authenticated API call


## API contract (expected by the template)

- `POST /users/sessions`
  - body: `{ user: { username, password } }`
  - response: `{ refresh_token: string, access_token: string }`

- `POST /users/refresh_token`
  - body: `{ refresh_token: string }`
  - response: `{ data: { refresh_token: string, access_token: string } }`

You can adjust shapes if your backend differs—update the plugin and page accordingly.


## Tokens and storage

- Access token: `useState('access_token')`. It’s in-memory (lost on full reload unless you persist/rehydrate it). Consider persisting to a cookie/localStorage if needed.
- Refresh token: `useCookie('refresh_token')`. Defaults to a client-accessible cookie. For production, prefer an httpOnly cookie set by the server.


## Configuration

Set the public API base URL via environment variable so `$api` knows where to send requests:

```bash
BACKEND_URL=https://your.api.example.com
```

Nuxt config reads this at runtime via `useRuntimeConfig().public.apiBase` (used in `app/plugins/api.ts`).


## Usage guide

- Log in on the example page with your backend credentials. On success the template stores tokens and you can call `useAuthFetch` to hit protected endpoints.
- To make authenticated API calls in components/composables:

```ts
const { data, error, refresh } = await useAuthFetch('/clients')
```

- To call any HTTP method or pass options, use `useFetch` options normally—they’ll flow through `$api`:

```ts
await useAuthFetch('/projects', { method: 'POST', body: { name: 'Demo' } })
```