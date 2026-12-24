# Standalone Integration Guide (`@redbricksoftware/token-svc-ui`)

`@redbricksoftware/token-svc-ui` is a standalone React component library + TanStack Query hooks package for [`@redbricksoftware/token-svc`](https://github.com/redbricksoftware/token-svc). Wire types and enums come from `@redbricksoftware/token-svc-sdk/types` (zero runtime HTTP client code in the browser bundle).

---

## 1. Entry Points

| Import | Contents |
| --- | --- |
| `@redbricksoftware/token-svc-ui` | Full UI components (`AdminConsole`, `OrgUsageHistory`, `CostEstimator`, `ModelCatalogBrowser`, `TokenSvcProvider`, etc.) + hooks + types |
| `@redbricksoftware/token-svc-ui/hooks` | Headless TanStack Query hooks & provider only (no component tree or CSS required) |
| `@redbricksoftware/token-svc-ui/styles.css` | Optional precompiled, **preflight-free** Tailwind theme + utility CSS |

---

## 2. Styling (Choose One)

### Non-Tailwind Host Apps
Import the precompiled stylesheet once in your app entry:

```ts
import '@redbricksoftware/token-svc-ui/styles.css';
```

It is built from Tailwind `theme.css` + `utilities.css` **without Tailwind Preflight**, so it never clobbers your existing reset or base styles.

### Tailwind Host Apps
Do **not** import `styles.css`. Instead, scan the package's `dist/` directory:

- **Tailwind v4:**
  ```css
  @import "tailwindcss";
  @source "../node_modules/@redbricksoftware/token-svc-ui/dist";
  ```
- **Tailwind v3:**
  ```js
  content: [
    './src/**/*.{ts,tsx}',
    './node_modules/@redbricksoftware/token-svc-ui/dist/**/*.js',
  ],
  ```

---

## 3. Routing & Auth (`apiStyle`)

`<TokenSvcProvider config={...}>` supports two built-in route styles (or custom per-endpoint overrides via `config.routes`):

- **`apiStyle: 'direct'` (default):** calls `/v1/*` paths matching `@redbricksoftware/token-svc` directly. Hides the BFF-only environment card on `SystemTab`.
- **`apiStyle: 'bff'`:** calls `/admin/token-svc/*`, `/organizations/:orgId/token-svc/*`, and `/token-svc/catalog/*` for BFF backends.

### Backend Proxy Requirement
Never put `tok_admin_*` keys in browser code. Mount an authenticated reverse proxy in your backend using **`@redbricksoftware/token-svc-sdk/proxy`**:

- Express / NestJS / Fastify: `createNodeProxyHandler`
- Next.js App Router / Remix / Hono / Edge: `createFetchProxyHandler`

Both drop browser cookies and inbound `Authorization`/`X-Admin-Key` headers, block `/internal/*` (including traversal/encoded variants) with `403`, and inject your server-side `TOKEN_SVC_ADMIN_KEY`.

---

## 4. Development & `dist/` Contract

`dist/` (including `dist/styles.css`) is committed for GitHub-URL consumers and verified by `scripts/check-exports.mjs`:

```bash
npm run typecheck
npm run typecheck:test
npm run lint
npm run build
npm test
npm run check:dist
```
