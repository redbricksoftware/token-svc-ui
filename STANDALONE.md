# Standalone Guide: `@redbricksoftware/token-svc-ui`

`@redbricksoftware/token-svc-ui` provides drop-in React components and TanStack Query hooks for managing organizations, API keys, webhooks, LLM/model pricing catalogs, usage history, credit estimates, and billing exports backed by [`@redbricksoftware/token-svc`](https://github.com/redbricksoftware/token-svc).

It has **zero private dependencies** and ships with configurable API routing (`direct`, `bff`, or per-endpoint overrides) and string overrides for white-labeling/localization.

---

## 1. Installation

```sh
npm install github:redbricksoftware/token-svc-ui
```

Ensure peer dependencies are present in your host app:

```sh
npm install react react-dom react-router @tanstack/react-query react-hook-form axios
```

### Tailwind CSS v4

Components use Tailwind utility classes. Add the library's `dist/` directory to Tailwind's `@source` scan in your main CSS file:

```css
@import "tailwindcss";
@source "../node_modules/@redbricksoftware/token-svc-ui/dist/**/*.{js,ts,tsx}";
```

---

## 2. Routing Modes (`apiStyle` and `routes`)

`<TokenSvcProvider>` supports two built-in URL presets plus per-endpoint overrides:

### Option A: `apiStyle: 'direct'` (default)
Calls `@redbricksoftware/token-svc` `/v1/*` routes directly.

- Best for internal/VPN-only admin consoles or local development.
- `SystemTab` automatically hides the BFF Environment card (`adminSystemEnv()` returns `null`).
- **Security warning:** Never embed a `tok_admin_*` key in a public browser bundle. For production SaaS apps, use Option B (a BFF proxy).

```tsx
<TokenSvcProvider
  config={{
    baseUrl: 'http://localhost:3001',
    auth: {
      mode: 'header',
      getHeaders: () => ({ 'X-Admin-Key': adminKey }),
    },
    apiStyle: 'direct',
  }}
>
  <AdminConsole basePath="/admin/tokens" />
</TokenSvcProvider>
```

### Option B: `apiStyle: 'bff'` (recommended for production)
Browser talks to your own backend using your app's normal session cookie or JWT, and your backend forwards authenticated requests server-to-server to `token-svc` using `X-Admin-Key` (never exposing `token-svc` keys to the browser).

Built-in `'bff'` paths:
- Admin:
  - `GET / POST /admin/token-svc/orgs` → `/v1/admin/organizations`
  - `GET / PATCH /admin/token-svc/orgs/:id` → `/v1/admin/organizations/:id`
  - `GET / POST /admin/token-svc/orgs/:id/api-keys` → `/v1/admin/organizations/:id/api-keys`
  - `DELETE /admin/token-svc/orgs/:id/api-keys/:keyId` → `/v1/admin/organizations/:id/api-keys/:keyId`
  - `GET / PUT /admin/token-svc/orgs/:id/webhooks` → `/v1/admin/organizations/:id/webhooks`
  - `GET /admin/token-svc/orgs/:id/usage` → `/v1/admin/organizations/:id/usage`
  - `POST /admin/token-svc/orgs/:id/billing-export/run` → `/v1/admin/organizations/:id/billing-export/run`
  - `GET /admin/token-svc/orgs/:id/exports/:exportId.csv` → `/v1/admin/organizations/:id/exports/:exportId.csv`
  - `GET /admin/token-svc/billing-exports` → `/v1/admin/billing-exports`
  - `GET / POST /admin/token-svc/catalog/llms` → `/v1/admin/catalog/llms`
  - `GET / POST /admin/token-svc/catalog/models` → `/v1/admin/catalog/models`
  - `GET / POST /admin/token-svc/catalog/models/:modelId/prices` → `/v1/admin/catalog/models/:modelId/prices`
  - `GET /admin/token-svc/system/admin-keys` → `/v1/admin/api-keys`
  - `GET /admin/token-svc/system/env` → optional BFF-owned `{ baseUrl, timeoutMs }`
- Org:
  - `GET /organizations/:orgId/token-svc/usage` → `/v1/admin/organizations/:orgId/usage`
  - `GET /organizations/:orgId/token-svc/usage.csv` → `/v1/admin/organizations/:orgId/usage.csv`
  - `GET /organizations/:orgId/token-svc/credit/balance` → `/v1/organizations/:orgId/credit/balance`
  - `POST /organizations/:orgId/token-svc/credit/estimate` → `/v1/organizations/:orgId/credit/estimate`
- Public catalog:
  - `GET /token-svc/catalog/llms` → `/v1/catalog/llms`
  - `GET /token-svc/catalog/models` → `/v1/catalog/models`

### Option C: Custom `routes` overrides
Override any subset of routes on top of `'direct'` or `'bff'`:

```tsx
<TokenSvcProvider
  config={{
    baseUrl: '/api',
    auth: { mode: 'cookie' },
    apiStyle: 'bff',
    routes: {
      adminSystemEnv: () => null, // hide the Environment card in SystemTab
      orgCreditBalance: (orgId) => `/tenants/${encodeURIComponent(orgId)}/credits/balance`,
    },
  }}
>
  {children}
</TokenSvcProvider>
```

You can also inspect or extend `DIRECT_ROUTES`, `BFF_ROUTES`, and `resolveTokenSvcRoutes` directly from the package export.

---

## 3. Authentication Modes

- **`{ mode: 'cookie' }`**: sets `withCredentials: true` on axios requests (HttpOnly session cookies).
- **`{ mode: 'header', getHeaders: () => ({ ... }) }`**: awaits `getHeaders()` before every request so async token refresh works cleanly.

401 and 403 responses bubble unchanged to your host app (session refresh belongs to the host). Network errors and 5xx responses invoke `config.onError?.(scrubbedError)` with auth headers and request bodies stripped.

---

## 4. Customizing Copy & Branding

Pass a partial `strings` override to `TokenSvcConfig`:

```tsx
<TokenSvcProvider
  config={{
    baseUrl: '/api',
    auth: { mode: 'cookie' },
    strings: {
      nav: {
        adminNavLabel: 'Usage & Billing Admin',
      },
      credits: {
        canProceed: 'Sufficient balance available',
      },
    },
  }}
>
```

All unspecified keys fall back to the defaults in `STRINGS`.

---

## 5. Components & Hooks

### Components (`@redbricksoftware/token-svc-ui`)
- `<AdminConsole basePath="/admin/tokens" />` — Multi-tab console (`orgs`, `catalog`, `billing-exports`, `system`); mount on a wildcard route like `/admin/tokens/*`.
- `<OrgUsageHistory orgId={orgId} allowExport />` — Paginated usage table with optional CSV download.
- `<CostEstimator orgId={orgId} llm="anthropic" model="claude-sonnet-4" estimate={{ inputTokens: 1000n, outputTokens: 500n }} />` — Live credit cost estimate + balance status.
- `<ModelCatalogBrowser />` — Read-only catalog browser for LLMs/models/pricing.
- `<MoneyInput />`, `<NotAuthorized />`, `<TokenSvcErrorBoundary />` — Shared UI utilities.

### Hooks (`@redbricksoftware/token-svc-ui/hooks`)
- Admin: `useTokenSvcOrgs`, `useTokenSvcOrg`, `useCreateOrg`, `useUpdateOrg`, `useOrgApiKeys`, `useCreateOrgApiKey`, `useRevokeOrgApiKey`, `useOrgWebhooks`, `useUpdateOrgWebhooks`, `useCatalogLlms`, `useCatalogModels`, `useCreateLlm`, `useCreateModel`, `useSetModelPrice`, `useModelPriceHistory`, `useBillingExportRuns`, `useTriggerBillingExport`, `useDownloadExportCsv`, `useAdminUsage`.
- Org: `useOrgUsage`, `useDownloadUsageCsv`, `useOrgCreditBalance`, `useOrgCreditEstimate`.
- Catalog: `usePublicCatalogLlms`, `usePublicCatalogModels`.

---

## 6. Note on `@redbricksoftware/token-svc-shared-dto`

This library already depends on `@redbricksoftware/token-svc-shared-dto` and re-exports all needed DTO types and enums using browser-safe subpath imports. You only need to install `token-svc-shared-dto` directly if you import types outside `@redbricksoftware/token-svc-ui`.
