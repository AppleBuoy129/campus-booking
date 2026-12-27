# Rendering decisions

| Page | Strategy | Reason |
|------|----------|--------|
| `/` | SSG (`force-static`) | The text and links never change per user or per request, so build once and serve from cache. |
| `/resources` | SSR, dynamic, not cached (`force-dynamic`, `cache: 'no-store'`) | The results depend on the `page` and `q` query values, and availability must be current. |
| `/resources/[id]` | ISR (`revalidate = 30`) | One item's details rarely change, so it is cached for speed; availability is at most about 30 seconds old. Unknown ids call `notFound()` and show the custom 404. |
| `/dashboard` | SSR shell (reads the session cookie) + Client Component with TanStack Query | The data is private to the logged-in student, and needs loading/error states and optimistic updates in the browser. |
| `/staff` | SSR, dynamic, not cached | Private data, and the staff role must be checked on the server on every request. |
| `/login` | Static shell + Client Component | The form is interactive and calls `signIn` in the browser; nothing in it is per-user. |
