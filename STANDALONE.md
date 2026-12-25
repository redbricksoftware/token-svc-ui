# Standalone Integration Guide (`@redbricksoftware/token-svc-ui`)

`@redbricksoftware/token-svc-ui` is a standalone React component library + TanStack Query hooks package for [`@redbricksoftware/token-svc`](https://github.com/redbricksoftware/token-svc). Wire types and enums come from `@redbricksoftware/token-svc-sdk/types` (zero runtime HTTP client code in the browser bundle).

---

## 1. Entry Points

| Import | Contents |
| --- | --- |
| `@redbricksoftware/token-svc-ui` | Full UI components (`AdminConsole`, `OrgCreditBalanceCard`, `OrgUsageHistory`, `CostEstimator`, `ModelCatalogBrowser`, `TokenSvcProvider`, etc.) + hooks + types |
| `@redbricksoftware/token-svc-ui/hooks` | Headless TanStack Query hooks & provider only (no component tree or CSS required) |
| `@redbricksoftware/token-svc-ui/styles.css` | Optional precompiled, **preflight-free** Tailwind theme + utility CSS |

---

## 2. Admin Console Tabs & Org Widgets

`<AdminConsole basePath="/admin/tokens" />` renders 8 top-level tabs:

1. **Organizations** (`/orgs/*`) — org CRUD and per-org detail sub-tabs: `Overview` (incl. plan assignment & live entitlements), `Usage` (presets, daily rollups, vendor/model breakdown, meter usage breakdown, rating summary, submit & void meter events), `Credits` (credit policy & velocity warnings, metering toggle, grants, base/flat fee schedules, meter caps), `API keys`, `Webhooks` (event filters, test ping, delivery log & replay), `Billing exports`.
2. **Catalog** (`/catalog/*`) — LLMs, models, and price history.
3. **Meters** (`/meters`) — billable meters, visual `TierBracketsEditor` for `GRADUATED`/`VOLUME` rate cards, free-tier included units & min/max commitments, publish/retire, and simulator.
4. **Plans** (`/plans`) — reusable plans bundling credit policy defaults, base/flat fee defaults, meter cap defaults, and feature entitlements.
5. **Credit pricing** (`/credit-pricing`) — credit peg, token-to-credit ratio rate cards with margin readout, and reconciliation.
6. **Billing targets** (`/billing-targets`) — visual `TargetConfigBuilder` (`CSV_TEMPLATE`, `HTTP_MAPPED` incl. `BASIC` auth, `STRIPE` incl. `valueScale`) with Raw JSON toggle, preview, submit, inspect output/error, download CSV, and replay.
7. **Billing exports** (`/billing-exports`) — all-orgs export history and CSV download.
8. **System** (`/system`) — environment overview, cross-org rating summary, and admin keys.

Standalone org widgets: `<OrgCreditBalanceCard orgId={...} />` (renders an accessible amber `role="status"` callout when `softCapExceeded` or `warnings` are present), `<OrgEntitlementsCard orgId={...} />` (plan badge, feature flags, color-coded meter cap progress bars), `<OrgMetersUsageCard orgId={...} />` (current-period rated line items & total USD), `<OrgUsageHistory />`, `<CostEstimator />`, and `<ModelCatalogBrowser />`.

### Selected Hooks (exported from `.` and `./hooks`)

- Meters & events: `useMeters`, `useCreateMeter`, `useMeterRateCards`, `useCreateMeterRateCard`, `usePublishMeterRateCard`, `useRetireMeterRateCard`, `useSimulateMeterRateCard`, `useOrgMeterEvents`, `useSubmitMeterEvent`, `useVoidMeterEvent`, `useOrgRatingSummary`
- Fees & caps: `useOrgFeeSchedules`, `useOrgMeterCaps` (plus create/update/delete mutations)
- Billing targets: `useBillingTargets`, `useCreateBillingTarget`, `useUpdateBillingTarget`, `useDeleteBillingTarget`, `usePreviewBillingTarget`, `useSubmitBillingTarget`, `useBillingSubmissions`, `useBillingSubmissionsInfinite`, `useReplayBillingSubmission`, `useDownloadSubmissionCsv`
- Webhook observability: `useOrgWebhookDeliveriesInfinite`, `useReplayOrgWebhookDelivery`, `useTestOrgWebhook`
- Plans, entitlements & meter analytics: `usePlans`, `useCreatePlan`, `useUpdatePlan`, `useDeletePlan`, `useOrgPlan`, `useAssignOrgPlan`, `useUnassignOrgPlan`, `useAdminOrgEntitlements`, `useOrgMeterBreakdown`, `useCrossOrgRatingSummary`, `useOrgEntitlements`, `useOrgMeterUsageSummary`, `useOrgMeterUsageBreakdown`
- Credits & pricing: `useCreditPeg`, `useSetCreditPeg`, `useCreditRateCards`, `useCreateCreditRateCard`, `useUpdateCreditRateCard`, `useDeleteCreditRateCard`, `usePublishCreditRateCard`, `useRetireCreditRateCard`, `useCreditRateCardMarginReadout`, `useCreditReconciliation`, `useOrgCreditPolicy`, `useUpdateOrgCreditPolicy`, `useOrgCreditGrants`, `useCreateOrgCreditGrant`, `useSetOrgCreditMetering`, `useOrgCreditBalance`

---

## 3. Styling (Choose One)

### Non-Tailwind Host Apps
Import the precompiled stylesheet once in your app entry (omits Tailwind Preflight, so your base CSS is never reset):

```ts
import '@redbricksoftware/token-svc-ui/styles.css';
```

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

## 4. Routing, Auth & Runtime Strings

`<TokenSvcProvider config={...}>` supports two built-in route maps (plus custom overrides via `config.routes`):

- **`apiStyle: 'direct'` (default):** calls `/v1/*` paths matching `@redbricksoftware/token-svc` directly. Hides the BFF-only environment card on `SystemTab`.
- **`apiStyle: 'bff'`:** calls `/admin/token-svc/*`, `/organizations/:orgId/token-svc/*`, and `/token-svc/catalog/*` for BFF backends.
- **`config.strings`:** optional per-namespace partial override table applied at render time (e.g. `strings: { credits: { balanceTitle: 'Usage balance' } }`). Every namespace resets to defaults on update before re-applying overrides.

### Backend Proxy Requirement
Never put `tok_admin_*` keys in browser code. Mount an authenticated reverse proxy using **`@redbricksoftware/token-svc-sdk/proxy`**:

- Express / NestJS / Fastify: `createNodeProxyHandler` (streaming body)
- Next.js App Router / Remix / Hono / Edge: `createFetchProxyHandler`

Both drop browser cookies and inbound `Authorization`/`X-Admin-Key` headers, enforce segment-safe `stripPrefix`, block `/internal/*` (including traversal/encoded variants) with `403`, and inject your server-side `TOKEN_SVC_ADMIN_KEY`.

---

## 5. Development & `dist/` Contract

`dist/` (including `dist/styles.css`) is committed for GitHub-URL consumers and verified by `scripts/check-exports.mjs`:

```bash
npm run typecheck
npm run typecheck:test
npm run lint
npm run build
npm test
npm run check:dist
```
