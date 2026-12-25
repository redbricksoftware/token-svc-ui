# Embeddable Widgets Roadmap (`@redbricksoftware/token-svc-ui`)

This document tracks the full catalog of embeddable React widgets proposed for `@redbricksoftware/token-svc-ui`, covering every metering persona from individual users to platform super-admins.

- **Interactive visual & React JSX preview:** [widget-catalog-preview.html](./widget-catalog-preview.html) (self-contained static HTML — open directly in a browser; zero external CDN dependencies).
- **Status:** Phase 3 Complete — all 32 embeddable React 19 widgets + BYOS styling layer + projection engine are implemented in `src/components/widgets/`. Phase 4 (Angular) remains explicitly deferred.

---

## 1. Complete 32-Widget Inventory

| # | Component | Level / Persona | Metering Scenarios Covered | Readiness Status | Backend Endpoints / Gaps |
| --- | --- | --- | --- | --- | --- |
| 01 | `QuotaPill` | Individual User | Compact navbar/sidebar credit/quota pill with mini bar, status dot, and `+` quick top-up action (light/dark). | `New · API Ready` (org) / `Needs Backend Scope` (user credits) | `GET /v1/organizations/:orgId/credit/balance`; per-user credit pool needs backend sub-allocation. |
| 02 | `ResourceQuotaBar` | Individual User | Focused single-resource meter bar supporting fractional micro-units, soft-cap tick mark, reset countdown, and CTA. | `New · API Ready` | Meter caps scoped with `dimensionKey: 'subjectId'` + `GET /v1/entitlements`. |
| 03 | `UserAllocationCard` | Individual User | Personal multi-resource wallet: primary credit bar + multiple meter bars + daily velocity readout. | `API Ready` (meters) / `Needs Backend Scope` (credits) | Meter bars ready via `subjectId` caps; per-user credit allocation requires backend sub-ledger. |
| 04 | `PreFlightCostEstimate` | Individual User | Compact inline bar above Run/Generate: model badge, estimated credits, post-run balance, proceed/blocked badge, add-credits CTA. | `Enhance` (`CostEstimator`) | `POST /v1/organizations/:orgId/credit/estimate` + `GET /v1/organizations/:orgId/credit/balance`. |
| 05 | `QuotaStatusBanner` | Individual User | Full-width dismissible alert banner for healthy / soft-cap warning (amber) / hard-cap 429 block (red) with direct action CTA. | `New · API Ready` | Verdict `canProceed` / `boundWindow` / `softCapExceeded` / `warnings[]` + entitlements. |
| 06 | `UserActivityLedger` | Individual User | Personal consumption log with resource filter chips, exact micro-unit quantities, models/actions, and credits/units consumed. | `API Ready` (meters) / `Needs Backend Scope` (user token filter) | Meter events already carry `subjectId`; LLM `usage_events` need `subjectId` for user-scoped filtering. |
| 07 | `CreditTopUpPicker` | Purchasing & Capacity | Interactive credit pack selector + custom amount input + live post-purchase balance + checkout CTA. | `New · Host Callback` | Processor-agnostic; host redirects to checkout and issues a `TOP_UP` credit grant on webhook confirmation. |
| 08 | `ResourceCapacityOrderer` | Purchasing & Capacity | +/- steppers for ordering extra capacity on specific meters (`seats`, `storage_gb`, `outcomes`) with live rated delta preview. | `New · Host Callback` | Optional preview via `POST /v1/admin/meters/rate-cards/:id/simulate`; order execution via host callback. |
| 09 | `PlanUpgradeSwitcher` | Purchasing & Capacity | Side-by-side plan comparison cards (credits, meter caps, feature flags) with Monthly/Annual billing toggle. | `New · Host Callback` | Reads plan metadata from `token-svc` Plans API; upgrade/proration handled via host callback. |
| 10 | `AutoTopUpSettingsCard` | Purchasing & Capacity | Auto-recharge rule builder (trigger %, pack size, monthly safety limit) + overage vs. hard-stop toggle. | `New · Host Callback` | Host listens to `credit.threshold_reached` webhook, charges payment method, and issues grant. |
| 11 | `CapacityRequestForm` | Purchasing & Capacity | Enterprise employee→manager capacity request form (resource, amount, justification) with confirmation state. | `New · Host Callback` | Approval flow lives in host app (Slack/email/ITSM); approval calls grant or cap update API. |
| 12 | `TeamUsageRollupCard` | Manager / Team | Team KPI summary (allocated, consumed, remaining, projected run-out date), multi-resource bars, and 14-day burn sparkline. | `API Ready` (meters) / `Needs Backend Scope` (team credits) | Meters support `dimensionKey` rollups today; team-level credit pools require backend sub-allocation. |
| 13 | `TeamMemberUsageTable` | Manager / Team | Searchable/sortable member roster with mini utilization bars, credit/meter columns, % team share, status pill, and Adjust Cap action. | `API Ready` (meters) / `Needs Backend Scope` (user credits) | `GET /v1/meter-usage/breakdown?groupBy=subjectId` ready; per-user credits need backend sub-ledger. |
| 14 | `UserCapManagerPanel` | Manager / Team | Per-user quota editor configuring soft/hard meter caps, window (`DAY`/`WEEK`/`MONTH`), alert thresholds, and 429 enforcement. | `New · API Ready` | `/v1/admin/organizations/:orgId/meter-caps` with `dimensionKey: 'subjectId'`. |
| 15 | `TopConsumersLeaderboard` | Manager / Team | Switchable ranked horizontal bar chart (`Users`, `Teams`, `Projects`, `Models`). | `API Ready` (meters) / `Needs Backend Scope` (user/team LLM) | Breakdown API supports `groupBy` for meters; LLM tokens need `subjectId`/`dimensions`. |
| 16 | `OrgOverviewDashboard` | Org Owner / Admin | Unified org cockpit combining credit pool + run-out projection, multi-resource meter cap bars, feature flags, and purchase CTAs. | `Enhance` (`OrgCreditBalanceCard` + `OrgEntitlementsCard`) | `GET /v1/organizations/:orgId/credit/balance` + `GET /v1/entitlements`. |
| 17 | `OrgDimensionBreakdown` | Org Owner / Admin | Hierarchical expandable rollup table: Org Total → clickable Team rows → individual User rows underneath. | `API Ready` (meters) / `Needs Backend Scope` (team→user credits) | Meters support `dimensionKey`/`subjectId` grouping; cross-resource credit rollups need LLM dimensions. |
| 18 | `OrgUsageTrendsChart` | Org Owner / Admin | Stacked daily bar chart with `7d` / `30d` / `This Month` presets and metric selector (`Credits`, `Outcomes`, `USD Cost`). | `New · API Ready` | `GET /v1/admin/usage/:orgId/rollups` + `GET /v1/meter-usage/breakdown`. |
| 19 | `OrgChargesBreakdownCard` | Org Owner / Admin | Live accruing period bill: recurring base fees + tiered meter usage (free included units & tier) + LLM credit overages + CSV export. | `Enhance` (`OrgMetersUsageCard`) | `GET /v1/meter-usage/summary` (`OrgPeriodRatingSummaryDTO`). |
| 20 | `OrgSpendControlsCard` | Org Owner / Admin | Org self-service guardrails: daily/weekly velocity warning & cutoff inputs, alert threshold chips, and webhook/email notification summary. | `New · API Ready` | Credit policy update + org webhook config (`alertEventFilter`). |
| 21 | `OrgUsageExplorer` | Org Owner / Admin | Filterable org audit ledger with filter chips, exact micro-unit quantities, credit & USD columns, cursor pagination, and CSV export. | `Enhance` (`OrgUsageHistory`) | `GET /v1/admin/organizations/:id/usage` + meter events + CSV download. |
| 22 | `CrossOrgConsumptionMatrix` | Platform Super-Admin | Multi-tenant rollup table across customer orgs: billed USD, provider cost, blended margin %, and cap alert counts. | `New · API Ready` | `GET /v1/admin/rating/cross-org-summary` + `GET /v1/admin/cost/cross-org-summary`. |
| 23 | `EntitlementGuard` | Individual User | Declarative React wrapper (`overlay` / `disable` / `hide`) gating buttons, routes, or panels by feature flag or hard cap. | `New · API Ready` | `GET /v1/entitlements` + cap verdict. |
| 24 | `LiveReservationBadge` | Individual User | In-flight credit hold readout (held, settled, est. release, TTL countdown) with 3-slice balance bar and extend/settle actions. | `New · API Ready` | Credit reservation partial settlement (`actualCreditsMicro` + `releasedDeltaMicro`) & extend TTL APIs. |
| 25 | `PricingCalculatorWidget` | Purchasing & Capacity | Multi-slider what-if cost estimator (seats, outcomes, credits) recommending the best plan with estimated savings. | `New · API Ready` + `Host Callback` | `POST /v1/admin/meters/rate-cards/:id/simulate` + Plans API; plan selection via host callback. |
| 26 | `CreditGrantLedger` | Purchasing & Capacity | Active credit buckets (promo, monthly allotment, top-ups) with FIFO burn order, expiration badges, and grant/clawback history. | `New · API Ready` | `GET /v1/admin/organizations/:orgId/credit/grants`. |
| 27 | `CapacityApprovalQueue` | Manager / Team | Manager/admin approval inbox pairing with `CapacityRequestForm`: view requester usage + projection, partial approve, or deny. | `New · Host Callback` | Approval state lives in host app; `onApprove` triggers credit grant or cap update API. |
| 28 | `OrgPoolAllocator` | Manager / Team | Bulk org → team/user pool distributor with live unallocated buffer bar, Split Evenly, and shared-pool ceiling toggle. | `API Ready` (meter caps) / `Needs Backend Scope` (credit pool) | Meter caps ready today; hard per-team credit sub-pools require backend credit sub-ledger. |
| 29 | `BillingHistoryCard` | Org Owner / Admin | Past billing periods table (base + tiered meters, overages, final USD) with CSV export and host invoice PDF link callback. | `New · API Ready` | Billing exports + historical rating summaries; PDF links delegate to host billing provider. |
| 30 | `AlertActivityFeed` | Org Owner / Admin | Chronological feed of threshold, soft-cap, velocity cutoff, and hard-cap alerts with Adjust Cap and Replay actions. | `New · API Ready` | `webhook_deliveries`, `meter_alert_state`, and `credit_alert_state`. |
| 31 | `OrgWebhookAlertsCard` | Org Owner / Admin | Org-owner self-service webhook config: URL, masked secret rotation, `alertEventFilter`, test ping, and delivery replay. | `New · API Ready` | `useOrgWebhooks`, `useTestOrgWebhook`, `useOrgWebhookDeliveriesInfinite`. |
| 32 | `ModelMixBreakdownCard` | Org Owner / Admin | LLM FinOps view: proportional model mix bar, calls, avg cr/call, spend per model, and routing savings hint. | `New · API Ready` | `GET /v1/admin/usage/:orgId/breakdown?by=MODEL`. |

**Existing widgets retained (not duplicated above):** `ModelCatalogBrowser`, `AdminConsole`, `SetupWizard`, `TokenAssistantDrawer` (`AiSettingsPanel`, `AiProposalCard`).

### Optional `showProjection` Prop & Bar Semantics

Nine utilization/status widgets support an opt-in **`showProjection`** prop (default `false` or configurable per host) that renders projected end-of-period consumption alongside actuals:

- **Widgets supporting `showProjection`:**
  1. `QuotaPill` (#01)
  2. `ResourceQuotaBar` (#02)
  3. `UserAllocationCard` (#03)
  4. `QuotaStatusBanner` (#05)
  5. `TeamUsageRollupCard` (#12)
  6. `TeamMemberUsageTable` (#13)
  7. `OrgOverviewDashboard` (#16)
  8. `OrgDimensionBreakdown` (#17)
  9. `CrossOrgConsumptionMatrix` (#22)
- **Visual & behavioral contract:**
  - **Actual vs. projected:** Solid fill represents actual recorded usage; a diagonal hatched extension represents projected additional consumption through period end (`actual → projected`).
  - **Within limit (`projected ≤ 100%`):** Standard `0–100%` track; blue hatched tail below 80%, amber hatched tail between 80% and 100%.
  - **Overage-allowed mode (`>100%`):** Track dynamically rescales past `100%`, renders a crisp vertical **`100%` limit marker**, and fills projected (or actual) usage beyond `100%` with a red hatched overage segment plus an overage delta/estimate caption (e.g. `Projected: 128% (+28% overage · est. +$22.40)`).
  - **Hard-stop mode (`enforceHardCap: true` / `HARD_CAP`):** Track stays clamped at `100%` (never visually exceeds `100%`), renders a solid red **`Hard stop · 100%`** wall on the right edge, and displays a shortfall / hit-date callout prompting the user to request more capacity or top up (e.g. `Projected 128% — hits 100% hard stop ~Dec 27 (shortfall: 56 outcomes)` + action link).
  - **Toggleable preview:** In [widget-catalog-preview.html](./widget-catalog-preview.html), use the sticky **Projected: ON/OFF** and **Cap Mode: Overage (>100%) / Hard Stop (100% Clamp)** toggles alongside **Scenario** to inspect every combination.

### Cross-Cutting Design Standards

All 32 widgets should share these seven cross-cutting capabilities:

1. **Display unit / price-visibility mode (`displayMode: 'credits' | 'usd' | 'both'`):** Hide `$` from individual employees (showing only credits/units) while showing USD + credits to managers and org owners.
2. **Third bar slice for Reserved / In-Flight holds:** Optional pulsing dotted segment rendered between `Actual (solid)` and `Projected (hatched)` when credit reservations are active (toggleable via **In-Flight: ON/OFF** in the preview).
3. **Unlimited / Unmetered & Zero-Usage edge states:** Clean continuous `∞` bar when `limit === null` (never divides by zero), and a `minDaysForProjection` guard (e.g., 24h) so Day-1 accounts don't show noisy runaway projections.
4. **CSS custom properties + dark mode (`data-theme="dark"`):** Semantic tokens (`--tsui-bg`, `--tsui-border`, `--tsui-accent`, `--tsui-ok`, `--tsui-warn`, `--tsui-danger`) in `@redbricksoftware/token-svc-ui/styles.css` for fast host theming.
5. **Custom terminology / localization (`config.strings`):** Every widget reads labels from `config.strings` so hosts can rename *Credits* → *AI Units*, *Points*, or *Tokens* globally with one prop.
6. **Event-driven & polling refresh:** Export a `useInvalidateTokenSvc()` helper alongside `refetchInterval` so hosts can refresh `QuotaPill` and balance cards immediately after an AI run or top-up completes.
7. **Accessibility on projection bars:** Every bar includes `role="progressbar"`, `aria-valuemin`/`aria-valuemax`/`aria-valuenow`, and descriptive `aria-valuetext` (covering actual, reserved, projected, overage, and hard-stop hit dates).

---

## 2. Backend Capabilities vs. Needed Extensions

### Already Available in `@redbricksoftware/token-svc`
- Exact `bigint` micro-unit (`1 = 1_000_000n`) metering and fractional quantities for generalized meters.
- `subjectId` and arbitrary `dimensions` JSONB on `meter_events`.
- Meter/dimension-scoped soft & hard caps (`dimensionKey: 'subjectId'` or custom key like `teamId`), threshold alerts, webhooks, and opt-in `429` enforcement.
- Self-service entitlements snapshot (`GET /v1/entitlements`), rated period summary (`GET /v1/meter-usage/summary`), and grouped meter breakdown (`GET /v1/meter-usage/breakdown?groupBy=subjectId`).
- Cross-org rating and cost summaries (`GET /v1/admin/rating/cross-org-summary`, `GET /v1/admin/cost/cross-org-summary`).

### Backend Extensions Needed (Decision Gate — Phase 2)
1. **Per-user & team attribution on LLM token usage:** add optional `subjectId` and `dimensions` to `usage_events` (or roll up via proxy/sub-orgs) so `UserActivityLedger`, `TopConsumersLeaderboard`, and `OrgDimensionBreakdown` cover LLM tokens alongside meters.
2. **Per-user & team credit sub-allocations:** if companies want hard/soft *credit* budgets per user or team (not just per org), add a sub-allocation/ledger layer (or document sub-org modeling as the supported pattern).
3. **Self-serve purchasing boundary:** keep `@redbricksoftware/token-svc` payment-processor-agnostic; all purchasing/order widgets accept host-provided callbacks (`onCheckout`, `onOrder`, `onSelectPlan`, `onSave`, `onSubmitRequest`).

---

## 3. TODO — Angular Support (Deferred; Do Not Start Until React Is 100%)

- **Status:** `TODO / DEFERRED` — **Do not begin Angular work until all approved React 19 widgets in `@redbricksoftware/token-svc-ui` are built, tested, and at 100%.**
- **Goal:** Provide first-class Angular embeddability with feature parity against the finalized React widget catalog and `@redbricksoftware/token-svc-ui/styles.css`.
- **Candidate approaches to evaluate once React reaches 100%:**
  1. **Native Angular standalone components + signals** (`@redbricksoftware/token-svc-ui-angular`) — zero React runtime in Angular hosts, idiomatic DI/signals/inputs, reuses `@redbricksoftware/token-svc-sdk/types` and preflight-free `styles.css`.
  2. **Web Components / Custom Elements wrapper** (wrapping the completed React widgets via custom elements) — single UI implementation to maintain across React, Angular, and other frameworks, at the cost of bundling React in the wrapper.
- **Prerequisites before starting Angular:**
  - All approved React widgets implemented, accessible, and covered by unit/integration tests.
  - Prop contracts, strings overrides, and CSS tokens stabilized.
  - Backend attribution/sub-allocation decisions finalized.
