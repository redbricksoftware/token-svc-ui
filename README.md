# `@redbricksoftware/token-svc-ui`

Standalone React component library and TanStack Query hooks for [`@redbricksoftware/token-svc`](https://github.com/redbricksoftware/token-svc).

- **Zero `@kineticflux/*` dependencies.**
- **MIT licensed**, npmjs-ready.
- Depends on `@redbricksoftware/token-svc-sdk` (importing browser-safe types from `@redbricksoftware/token-svc-sdk/types`).
- Ships an optional **preflight-free** precompiled stylesheet (`@redbricksoftware/token-svc-ui/styles.css`) for non-Tailwind hosts.

## Companion Repositories

- TypeScript SDK & reverse-proxy helpers: [`@redbricksoftware/token-svc-sdk`](https://github.com/redbricksoftware/token-svc-sdk)
- Service (Docker + GitHub): [`@redbricksoftware/token-svc`](https://github.com/redbricksoftware/token-svc)

## Documentation

- [STANDALONE.md](./STANDALONE.md) — full integration guide, styling options, route maps, and proxy contract.
- [INTEGRATION_PROMPT.md](./INTEGRATION_PROMPT.md) — copy-paste agent prompt for consumer projects.

## Screenshots

Captured with the preflight-free `@redbricksoftware/token-svc-ui/styles.css` bundle and mock `/v1/*` API data:

### Admin Console — Organizations
![Admin Console — Organizations](./docs/screenshots/admin-organizations.png)

### Admin Console — Organization API Keys
![Admin Console — Organization API Keys](./docs/screenshots/admin-org-detail.png)

### Admin Console — Model Catalog
![Admin Console — Model Catalog](./docs/screenshots/admin-catalog.png)

### Admin Console — Billing Exports
![Admin Console — Billing Exports](./docs/screenshots/admin-billing-exports.png)

### Org Widgets — Cost Estimator & Usage History
![Org Widgets — Cost Estimator & Usage History](./docs/screenshots/org-widgets.png)

## Install

```bash
npm install @redbricksoftware/token-svc-ui
# or from GitHub:
npm install github:redbricksoftware/token-svc-ui
```

Install peer dependencies:

```bash
npm install react react-dom react-router @tanstack/react-query react-hook-form axios
```

## Styling

### Option A — Non-Tailwind host (preflight-free CSS)

Import the precompiled stylesheet once in your app entry (omits Tailwind Preflight, so your base CSS is never reset):

```ts
import '@redbricksoftware/token-svc-ui/styles.css';
```

### Option B — Tailwind host

Skip `styles.css` and point your Tailwind scanner at `dist/`:

```css
/* Tailwind v4 (root CSS) */
@import "tailwindcss";
@source "../node_modules/@redbricksoftware/token-svc-ui/dist";
```

```js
// Tailwind v3 (tailwind.config.js)
content: ['./src/**/*.{ts,tsx}', './node_modules/@redbricksoftware/token-svc-ui/dist/**/*.js']
```

## Quick Start

```tsx
import { TokenSvcProvider, AdminConsole } from '@redbricksoftware/token-svc-ui';
import '@redbricksoftware/token-svc-ui/styles.css'; // omit if using Tailwind @source

export function TokenAdmin() {
  return (
    <TokenSvcProvider
      config={{
        baseUrl: '/admin/token-svc', // your authenticated proxy (see @redbricksoftware/token-svc-sdk/proxy)
        apiStyle: 'direct', // 'direct' (/v1/*) or 'bff' (/admin/token-svc/*)
        auth: {
          mode: 'header',
          getHeaders: async () => ({ Authorization: `Bearer ${await getAccessToken()}` }),
        },
        onError: (err) => console.error(err),
      }}
    >
      <AdminConsole />
    </TokenSvcProvider>
  );
}
```

## Development

```bash
npm install
npm run typecheck
npm run typecheck:test
npm run lint
npm run build
npm test
npm run check:dist
```

## License

[MIT](./LICENSE)
