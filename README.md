# `@redbricksoftware/token-svc-ui`

Standalone React component library and TanStack Query hooks for [`@redbricksoftware/token-svc`](https://github.com/redbricksoftware/token-svc) — the open-source usage-based metering, rating, credit/cap ledger, and billing-submission platform.

- **Zero `@kineticflux/*` dependencies.**
- **MIT licensed**, npmjs-ready.
- Depends on `@redbricksoftware/token-svc-sdk` (importing browser-safe types from `@redbricksoftware/token-svc-sdk/types`).
- Ships an optional **preflight-free** precompiled stylesheet (`@redbricksoftware/token-svc-ui/styles.css`) for non-Tailwind hosts.
- Supports **runtime UI copy overrides** via `config.strings` (`applyStringsOverride`).

## Features

- **8 Admin Console Tabs:**
  - **Organizations** — org CRUD and per-org detail sub-tabs: `Overview` (incl. plan assignment & live entitlements), `Usage` (date presets, daily rollups, vendor/model breakdown, meter usage breakdown, rating summary, submit & void meter events), `Credits` (credit policy, velocity warnings, metering toggle, grants, base/flat fee schedules, meter caps), `API keys`, `Webhooks` (event filtering, test ping, delivery log & replay), and `Billing exports`.
  - **Catalog** — LLMs, models, and price history.
  - **Meters** — billable meters, rate cards (`PER_UNIT`, `PACKAGE`, `GRADUATED`, `VOLUME`) with a visual `TierBracketsEditor`, free-tier included units & min/max commitments, publish/retire controls, and live rate simulator.
  - **Plans** — reusable plans bundling credit defaults, fee defaults, meter cap defaults, and feature entitlements.
  - **Credit pricing** — credit peg, token-to-credit ratio rate cards with margin readout, and reconciliation table.
  - **Billing targets** — visual `TargetConfigBuilder` for `CSV_TEMPLATE`, `HTTP_MAPPED` (incl. `BASIC` auth), and `STRIPE` (incl. `valueScale`) with a **Raw JSON / Visual builder** toggle, dry-run preview, submit, inspect output/errors, download CSV, and replay.
  - **Billing exports** — all-orgs export history and CSV download.
  - **System** — environment overview, cross-org rating summary, and admin keys.
- **Embeddable Org Widgets:** `OrgCreditBalanceCard` (with accessible amber soft-cap warning banner), `OrgEntitlementsCard` (plan badge, feature flags, meter cap progress bars), `OrgMetersUsageCard` (current-period rated line items & total USD), `OrgUsageHistory`, `CostEstimator`, and `ModelCatalogBrowser`.
- **Headless Hooks Entry:** `@redbricksoftware/token-svc-ui/hooks` for custom UIs without CSS or component trees.

## Companion Repositories

- TypeScript SDK, proxy & webhook verification: [`@redbricksoftware/token-svc-sdk`](https://github.com/redbricksoftware/token-svc-sdk)
- Service (Docker + GitHub): [`@redbricksoftware/token-svc`](https://github.com/redbricksoftware/token-svc)

## Documentation

- [STANDALONE.md](./STANDALONE.md) — full integration guide, tabs/widgets/hooks map, styling options, route maps, and runtime string overrides.
- [INTEGRATION_PROMPT.md](./INTEGRATION_PROMPT.md) — copy-paste agent prompt for consumer projects.

## Screenshots

Captured with the preflight-free `@redbricksoftware/token-svc-ui/styles.css` bundle and mock `/v1/*` API data:

### Admin Console — Organizations
![Admin Console — Organizations](./docs/screenshots/admin-organizations.png)

### Admin Console — Organization API Keys
![Admin Console — Organization API Keys](./docs/screenshots/admin-org-detail.png)

### Admin Console — Model Catalog
![Admin Console — Model Catalog](./docs/screenshots/admin-catalog.png)

### Admin Console — Credit Pricing
![Admin Console — Credit Pricing](./docs/screenshots/admin-credit-pricing.png)

### Admin Console — Billable Meters & Tier Builder
![Admin Console — Billable Meters & Tier Builder](./docs/screenshots/admin-meters.png)

### Admin Console — Billing Submission Targets
![Admin Console — Billing Submission Targets](./docs/screenshots/admin-billing-targets.png)

### Admin Console — Billing Exports
![Admin Console — Billing Exports](./docs/screenshots/admin-billing-exports.png)

### Org Widget — Credit Balance & Soft-Cap Warnings
![Org Widget — Credit Balance & Soft-Cap Warnings](./docs/screenshots/org-credit-balance.png)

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
        // strings: { nav: { meters: 'Usage meters' } }, // optional partial runtime overrides
      }}
    >
      <AdminConsole basePath="/admin/tokens" />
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
