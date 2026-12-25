# Design Spec: Full-Stack Setup Wizard & `$x.xx` Configuration Overhaul

- **Date:** 2026-12-25
- **Package:** `@redbricksoftware/token-svc-ui` (`token-svc-ui-standalone`)
- **Status:** Approved

---

## 1. Intent & Why

Configuring a complete usage-based billing setup today requires jumping across six separate admin tabs (`Catalog`, `Credit pricing`, `Meters`, `Plans`, `Organizations → Overview`, `Organizations → Credits`) and manually converting business numbers into raw internal units: micro-cents (`µ¢`), raw integer cents (`¢`), tokens-per-credit ratios, and basis points (`bps`).

This change does two tightly paired things in `token-svc-ui-standalone`:

1. **Adds a guided, full-stack 5-step Setup Wizard** alongside the existing 8 tabs (which remain intact as Advanced Mode). At every step, users can **select an already-configured item or create a new one inline**—so stable vendor model costs can be selected in one click, while new models, meters, plans, caps, and clients can be created without leaving the wizard.
2. **Moves all money configuration inputs and displays to `$x.xx` (cents minimum)** across both the Setup Wizard and the existing Advanced Mode tabs, eliminating micro-cents, raw cents, tokens-per-credit, and basis points from user-facing configuration.

---

## 2. Goals, Non-Goals, & Anti-Goals

### Goals
- Ship a 5-step full-stack `<SetupWizard />` component inside `AdminConsole` at `${basePath}/wizard` (with a top-level **Setup Wizard** nav link) and export `<SetupWizard />` from `src/index.ts`.
- Keep every existing tab and route working; keep the `AdminConsole` index redirect pointing to `orgs` so existing deep links, host apps, and e2e expectations do not break.
- Support **Select existing | Create new inline** at every wizard step.
- Standardize money configuration inputs and displays to `$x.xx` (2 decimal places maximum, BigInt-exact) in both the wizard and existing Advanced Mode tabs.
- Preserve zero backend and zero SDK schema changes: all existing REST routes, DTO shapes, and TanStack Query hooks work unchanged.
- Extend `src/strings.ts` with a `wizard` namespace and updated USD labels so runtime `config.strings` overrides continue to work across every namespace.
- Support idempotent retry on partial failure during final wizard execution so already-created records are not duplicated.

### Non-Goals
- No changes to `token-svc-standalone` or `@redbricksoftware/token-svc-sdk` (no DB migrations, no new endpoints, no SDK release).
- No changes to the legacy `token-svc-ui` package.
- No sub-penny individual unit pricing inputs in config UI:
  - LLM token prices are configured in `$x.xx` **per 1M tokens** (which preserves exact per-token resolution internally).
  - Sub-penny non-token meters (e.g., `$0.005/call`) are modeled via `PACKAGE` pricing (e.g., `$5.00` per `1,000` calls).
- **No server-side wizard draft persistence** (drafts and non-secret execution state persist in browser `sessionStorage` keyed by `config.baseUrl`).

### Anti-Goals
- **No floating-point money math.** All conversions between `$x.xx`, cents, micro-cents, credits, and ratios must use `bigint` arithmetic (via `parseMoneyInput` / `formatMoney` / BigInt helpers).
- **No silent precision destruction** on legacy non-penny backend values (e.g., blank speech audio rate on `ModelDetailView` preserves existing micro-cent rate verbatim).
- **No duplicate resource creation** if step N fails during wizard apply and the user clicks Retry.
- **No regressions** in `axe-core` accessibility tests, preflight-free `dist/styles.css`, or `config.strings` override behavior.

---

## 3. Approaches Considered

| Approach | Summary | Trade-offs | Decision |
| --- | --- | --- | --- |
| **1. Integrated `Setup Wizard` tab + shared `$x.xx` overhaul (Option A)** | Add `${basePath}/wizard` tab in `AdminConsole`, export `<SetupWizard />`, convert all admin money inputs/displays to `$x.xx`, and store selected model slugs as an optional `allowedModels` entitlement string on the Plan. | Zero backend/SDK migrations; fast to ship and test; drafts live in `sessionStorage` rather than DB; `allowedModels` is advisory/entitlement-based unless host app reads it. | **Selected** |
| **2. Full-screen modal wizard overlay** | Render the wizard in a modal over `AdminConsole` instead of a dedicated route/tab. | Cramped for multi-model/meter selection; harder to bookmark, deep-link, or switch temporarily to Advanced Mode. | Rejected |
| **3. Backend-persisted wizard + schema changes (Option B)** | Add server-side draft storage and a first-class `allowedModels` column/enforcement in `token-svc-standalone` + SDK + UI. | Large cross-repo scope (DB migrations, new endpoints, SDK publish) before validating the UX. | Rejected |

---

## 4. Shared `$x.xx` Money & Conversion Layer (`src/money/usdConfig.ts`)

Add a pure, BigInt-safe module `src/money/usdConfig.ts` (re-exported from `src/index.ts` if useful to host apps; definitely used by both the wizard and Advanced Mode tabs).

### 4.1 Input Parsing & Formatting Rules
- All dollar inputs accept `$x.xx`, `x.xx`, `1,234.56`, or whole dollars `50` via `parseMoneyInput(raw, 'USD')`.
- Inputs with 3+ decimal places fail validation with `STRINGS.money.tooManyDecimals`.
- Negative values are rejected unless explicitly permitted (e.g., credit grant clawbacks).
- All displays format via `formatMoney({ cents, currency: 'USD' })`.
- Helper `roundDivBigInt(numer: bigint, denom: bigint): bigint` performs exact half-up rounding for positive values: `(numer + denom / 2n) / denom`.
- Helper `microCentsToCentsRounded(microCents: string | bigint): bigint` converts micro-cents to nearest cent half-up (`roundDivBigInt(mc, 1_000_000n)`), while `microCentsToCentsExact` detects whether `mc % 1_000_000n !== 0n` (for displaying an optional `≈` note if a legacy backend record had sub-penny precision).

### 4.2 Exact Wire Mappings

| Domain field(s) | UI input / display unit | Conversion to wire | Conversion from wire |
| --- | --- | --- | --- |
| Whole-cent fields: `amountCents`, `minimumChargeCents`, `maximumChargeCents`, `flatFeeCents`, `totalCents`, `llmTotalCents`, `meterTotalCents`, `feeTotalCents` | `$x.xx` | `cents.toString()` (e.g. `$29.00` → `"2900"`) | `formatMoney({ cents, currency: 'USD' })` |
| LLM token prices: `inputMicroCentsPerToken`, `outputMicroCentsPerToken`, `cacheWriteMicroCentsPerToken`, `cacheReadMicroCentsPerToken`, `charMicroCents` | `$x.xx / 1M tokens` (or `/ 1M chars`) | **Exact 1:1:** `cents.toString()` (e.g. `$5.00 / 1M` → `"500"`, `$6.25 / 1M` → `"625"`) | `formatMoney({ cents: BigInt(wire), currency: 'USD' })` + ` / 1M` |
| Speech audio: `audioSecondMicroCents` | `$x.xx / sec` | `(cents * 1_000_000n).toString()` | `formatMoney({ cents: roundDivBigInt(mc, 1_000_000n), currency: 'USD' })` + ` / sec` (blank on `ModelDetailView` preserves existing legacy value verbatim) |
| Credit peg: `creditValueMicroCents` | `$x.xx / credit` (min `$0.01`) | `(cents * 1_000_000n).toString()` (reject `< 1n` cent with validation error) | `formatMoney({ cents: roundDivBigInt(mc, 1_000_000n), currency: 'USD' })` |
| Client LLM token pricing: `inPerCredit`, `outPerCredit`, `cacheReadPerCredit`, `cacheWritePerCredit` | `$x.xx / 1M tokens` | `tokensPerCredit = Number(roundDivBigInt(pegMicroCents, clientCentsPer1M))`. Require `clientCentsPer1M > 0n` and `clientCentsPer1M <= pegMicroCents` (so `tokensPerCredit >= 1`); otherwise show validation error instructing user to raise the credit value or lower the rate. | `effectiveCentsPer1M = roundDivBigInt(pegMicroCents, BigInt(tokensPerCredit))`, displayed as `$x.xx / 1M`. Show an inline note when rounding shifted the effective rate away from the entered dollar amount. |
| Margin guardrails: `marginTargetBps`, `marginFloorBps` | **Target markup %** (default `50%`), **Minimum markup %** (default `20%`) | Backend formula is `marginBps = round((Revenue / Cost) * 10_000)`. Conversion: `bps = Math.round((100 + markupPct) * 100)` (e.g. `50%` markup → `15000 bps`, `20%` → `12000 bps`). Require `targetMarkup >= floorMarkup`. | `markupPct = (bps / 100) - 100`, `multiplier = bps / 10000`, `grossMarginPct = bps > 0 ? (1 - 10000 / bps) * 100 : 0`. Display readouts as `+X% markup (Y.Yx · Z% gross margin)`. Handle `bps === Number.MAX_SAFE_INTEGER` (zero-cost edge case) as `—`. |
| Meter `unitPriceMicroCents` (top-level and inside `tiers[]`) | `$x.xx` (per unit, or per package when `PACKAGE`) | `(cents * 1_000_000n).toString()` | `formatMoney({ cents: roundDivBigInt(mc, 1_000_000n), currency: 'USD' })` |
| Meter `packageSizeMicro` | Plain units (e.g. `1000`) | `decimalToMicroString(raw)` (existing helper in `TierBracketsEditor.tsx`, moved/shared) | `microToDecimalString(wire)` (exact BigInt formatting, stripping trailing zeros) |
| Credit budgets / caps / grants: `allotmentCredits`, `overageCapCredits`, `dailyCutoffCredits`, `weeklyCutoffCredits`, `dailyWarningCredits`, `weeklyWarningCredits`, `amountCredits` | `$x.xx` when a credit peg is active (with `= X credits` live helper); falls back to raw credits input + helper notice in Advanced Mode when no peg is set | `credits = roundDivBigInt(cents * 1_000_000n, pegMicroCents)` | `cents = roundDivBigInt(BigInt(credits) * pegMicroCents, 1_000_000n)` formatted via `formatMoney`. On edit forms where a user does not touch a field, avoid lossy round-trip overwrites if raw credits didn't divide evenly (or show exact equivalent credits underneath). |
| Reconciliation `revenueMicroCents`, `costMicroCents` | `$x.xx` | Read-only | `formatMoney({ cents: roundDivBigInt(mc, 1_000_000n), currency: 'USD' })` |

> **Builder call — Sub-penny client token rates rounding:** Because the backend stores `inPerCredit` as an integer number of tokens per credit, e.g. at a `$0.01` peg (`1_000_000 µ¢`), `$10.00 / 1M` gives exact `1000` tokens/credit and `$3.00 / 1M` gives `3333` tokens/credit (`$3.00 / 1M` effective). Whenever the UI computes `tokensPerCredit`, it immediately displays the effective `$x.xx / 1M` and projected markup % so the user sees the exact integer-rounded result before publishing.

> **Builder call — Sub-penny `$x.xx` cap for `creditValueMicroCents`:** Minimum selectable peg in the UI is `$0.01` (`1000000 µ¢`). Existing backend pegs (like `$0.0135`) display rounded as `$0.01` with an inline tooltip/caption noting `exact value configured via API` when `mc % 1_000_000n !== 0n`, and submitting a new peg always writes exact cents (`cents * 1_000_000n`).

> **Builder call — `allowedModels` entitlement format (Option A):** Stored on the Plan's `entitlements` map as a comma-separated string key `allowedModels` (e.g. `"anthropic/claude-opus-5-6,google/gemini-2.5-pro"`), because `EntitlementValue` is `boolean | number | string` (arrays are rejected by `PlansService.validateEntitlementsMap`). The wizard defaults the "Restrict plan's `allowedModels` entitlement to selected models" toggle to **off** (or clearly labeled optional) and parses/serializes it seamlessly when enabled.

> **Builder call — Shared `UsdInput` component:** Extract a tiny uncontrolled/controlled `<UsdInput />` (or `src/components/shared/UsdInput.tsx`) built on `parseMoneyInput` and `formatMoney` so every non-RHF form (`CreditPricingTab`, `MetersTab`, `PlansTab`, `CreditsSubTab`, `SetupWizard`) shares identical validation, placeholder (`0.00`), `$` prefix styling, and blur-formatting without duplicating logic. Keep existing `<MoneyInput />` untouched for any external host consumers importing it.

---

## 5. Existing Advanced Mode Tabs — `$x.xx` Alignment

Update all 7 money-bearing existing admin tabs to use `usdConfig.ts` and `$x.xx` labels/formatting:

1. **`CatalogTab/ModelDetailView.tsx`**
   - Replace per-token `µ¢` inputs/table columns with `$x.xx / 1M tokens` (and `$x.xx / 1M chars`, `$x.xx / sec` for audio).
   - Keep `form.register` empty-default behavior so Submit stays disabled until required fields are filled and re-disables after save.
   - Preserve existing legacy `audioSecondMicroCents` / `charMicroCents` when left blank (no silent zeroing or rounding).
   - Update column legend and placeholders accordingly.
2. **`CreditPricingTab/index.tsx`**
   - **Credit peg:** display and edit as `$x.xx / credit` (min `$0.01`).
   - **Rate card create form:** replace `inPerCredit` / `outPerCredit` / `cacheReadPerCredit` / `cacheWritePerCredit` inputs with `$x.xx / 1M tokens` client prices; replace `marginTargetBps` / `marginFloorBps` with Target markup % (default `50`) and Minimum markup % (default `20`). Show live computed `tokens/credit` and effective `$x.xx / 1M` preview when a peg is active. Disable create (with a clear inline prompt to set the credit peg first) if no peg is configured.
   - **Rate card table & Margin readout panel:** format margins as `+X% markup (Y.Yx · Z% gross margin)`.
   - **Reconciliation table:** display Revenue and Provider Cost as `$x.xx` (remove `(µ¢)` headers).
3. **`MetersTab/index.tsx` & `TierBracketsEditor.tsx`**
   - Replace `Unit price (µ¢)` with `Unit price ($)` (or `Package price ($)` when `pricingModel === 'PACKAGE'`).
   - Replace `Package size (micro-units)` with `Package size (units)` (converting via `decimalToMicroString` / `microToDecimalString`).
   - Replace `Min charge (¢)` / `Max charge (¢)` / `Flat fee (cents)` with `Min charge ($)` / `Max charge ($)` / `Flat fee ($)`.
   - Show current unit price & commitment terms in USD inside the rate cards table (`min $75.00 · max $500.00`).
4. **`PlansTab/index.tsx`**
   - Read active credit peg via `useCreditPeg()`.
   - Credit policy defaults: when a peg is configured, show `Allotment ($)`, `Overage cap ($)` with live `= X credits` hint. If no peg is set, fall back to raw credits inputs with a small inline note linking mentally to setting the credit peg.
   - Fee defaults: replace `Cents` input with `Amount ($)` and format list values as `$x.xx`.
   - Plan summary table: show credit budget as `$x.xx` (when peg exists) or `X credits`.
5. **`OrganizationsTab/OrgDetail/CreditsSubTab.tsx`**
   - Read active credit peg via `useCreditPeg()`.
   - `CreditPolicyForm`: `Allotment ($)`, `Overage cap ($)`, `Daily cutoff ($)`, `Weekly cutoff ($)`, `Daily warning ($)`, `Weekly warning ($)` with live `= X credits` readout (fallback to raw credits if no peg).
   - Grants form & table: `Amount ($)` (allowing negative values for clawbacks, with `= X credits` hint when peg exists) and `$x.xx` display alongside credit count.
   - Fee schedules form & table: replace `Amount (cents)` / `{amountCents}¢` with `Amount ($)` / `$x.xx`.
6. **`BillingTargetsTab/index.tsx`**
   - Submissions history table `Total` column formatted as `$x.xx` via `formatMoney({ cents: s.totalCents, currency: 'USD' })`.
7. **`SystemTab/index.tsx`**
   - Cross-org rating summary `LLM`, `Meters`, and `Fees` totals formatted as `$x.xx` instead of raw `¢`.

Also check `src/strings.ts`:
- Update existing money-unit labels (`credits`, `fields`, `meters`, `catalog`) to `$x.xx`-based copy.
- Add a new `wizard` namespace containing all Setup Wizard titles, step names, button labels, and status messages.
- Verify `test/strings.test.ts` includes `'wizard'` in `shippedNamespaces`.

---

## 6. 5-Step Setup Wizard (`<SetupWizard />`)

### 6.1 Routing, Shell & Draft Persistence
- Mount in `AdminConsole` as the **first** top-level nav tab labeled **Setup Wizard** (`${basePath}/wizard`).
- Keep `AdminConsole`'s index route redirecting to `orgs` (backward compatible with existing tests and host apps).
- Export `SetupWizard` and `SetupWizardProps` from `src/index.ts`.
- Horizontal 5-step progress indicator showing step number, short label, and completed/active/pending status. Clicking completed steps jumps back without losing later step drafts.
- **Draft & retry-state persistence:** store wizard draft state **and** non-secret execution state (per-item `pending | running | done | failed` status, created resource IDs, error messages, and the promo credit grant's `idempotencyKey`) in `sessionStorage` under key `token-svc-ui:setup-wizard:${baseUrl}`. Guard all `sessionStorage` reads/writes in `try/catch` (private browsing/SSR safety). Clear both draft and execution state on explicit **Start over / Reset** or after a completed apply once the user clicks **Start another setup**. Never store plaintext API keys in `sessionStorage`.

### 6.2 File Decomposition
Keep components focused and readable:
```
src/components/admin/AdminConsole/SetupWizard/
  index.tsx                 # Shell, stepper, sessionStorage draft state, apply orchestration
  types.ts                  # WizardDraft, item statuses, execution state types
  applyWizardPlan.ts        # Dependency-ordered executor with per-item idempotent retry
  steps/
    Step1CreditAndModels.tsx
    Step2Meters.tsx
    Step3PlanAndFees.tsx
    Step4Caps.tsx
    Step5ReviewAndAssign.tsx
```

### 6.3 Step-by-Step UX & Behavior

#### Step 1 — Credit Value & AI Models
- **Credit value (peg):** Show current `$x.xx / credit` peg (or prompt to create one). Offer inline toggle: **Keep current** | **Set new `$x.xx / credit`**. Setting a new peg triggers an explicit warning callout noting that changing the peg shifts the effective dollar rate/margin of existing published rate cards and the dollar value of existing plan/org credit balances and caps. Must have a peg (existing or pending in draft) before advancing if any model client pricing is configured.
- **Existing models (Select existing):** Load `useCatalogLlms()`, `useCatalogModels({ enabled: true })`, and `useCreditRateCards()`. Group active models by provider (e.g. Anthropic, OpenAI, Google). Each model row has a checkbox and a status badge:
  - **Ready** (has provider cost & published rate card) — selectable with zero extra input, and offers an inline **Reprice** toggle that displays the current effective `$x.xx / 1M` rate and projected markup at the active/pending peg and lets the user create & publish a new bumped rate card version (e.g. `1.0` → `1.1`) in the same wizard run.
  - **Needs client pricing** (has provider cost, no published rate card) — expands inline `$x.xx / 1M` client pricing form + quick **`1.5x`**, **`2x`**, **`3x`** markup buttons derived from provider cost + markup floor (default `20%`).
  - **Needs provider cost** (no current price) — expands inline `$x.xx / 1M` provider cost + client pricing fields.
  - Note: To check provider cost without N+1 surprise calls when listing many models, use `model.currentPrice` if already present on the catalog model DTO, and fetch `useModelPriceHistory` only when a user checks/expands a model lacking `currentPrice`! (Verify during implementation whether `ModelRowDTO` carries `currentPrice`; if nullable/missing, expand fetches cleanly via query hook.)
- **Add new model / provider (Create new):** Inline collapsible **+ Add new model** card with provider dropdown **or** "+ New provider" (slug + display name), model slug + display name, provider cost (`$x.xx / 1M` in/out/cache read/cache write), client pricing (`$x.xx / 1M` + quick multiplier buttons), and target/minimum markup %. **Hard-blocks advancing** when client pricing falls below the minimum markup floor (clear inline error).
- **Model access entitlement:** Optional checkbox (default unchecked): *"Save selected models to this plan's `allowedModels` entitlement."* Can continue with 0 models selected (e.g. for a pure non-token meter plan). When paired with Step 3 **Reuse as-is**, the wizard **never** `PATCH`es the shared existing plan; instead it shows an inline notice in Steps 3 and 5 offering either a one-click switch to **Clone & customize** (saving `allowedModels` on the new plan) or applying `allowedModels` as a per-client `entitlementOverrides` entry when assigning a client in Step 5.

#### Step 2 — Non-Token Billable Meters
- **Existing meters (Select existing):** Checklist of existing meters from `useMeters()` showing display name, slug, unit, and aggregation. Users can pick any existing meters to include in the plan/caps flow.
- **Create new meter (Create new):** Inline **+ Create new meter** form adding a draft meter to the wizard list:
  - Display name, slug (auto-suggested from name until edited), unit, aggregation (`SUM`, `UNIQUE_COUNT`, `MAX`, `COUNT`, `LATEST`).
  - Rate card: pricing model (`PER_UNIT`, `PACKAGE`, `GRADUATED`, `VOLUME`), `$x.xx` unit/package price, package size (plain units for `PACKAGE`), shared `TierBracketsEditor` (in `$x.xx`!) for `GRADUATED`/`VOLUME`, free included units, optional `Min charge ($)` and `Max charge ($)`.
  - Drafts are auto-published on apply.
  - **Quick preview:** For newly drafted meters, compute a live client-side estimate preview (optional test quantity input showing estimated `$x.xx` total) so users can sanity-check math before publishing. For existing meters with a published rate card, allow running the server-side simulator directly via `useSimulateMeterRateCard`.

#### Step 3 — Plan Budget, Fees & Entitlements
- Mode switch at top: **Create new plan** | **Use / clone existing plan**.
  - When picking an existing plan: offer **Reuse as-is** (skips plan mutation; proceeds to Step 4/5) or **Clone & customize** (copies defaults into an editable draft with a new slug/name).
- Plan identity: name, slug (auto-suggested from name until edited), optional description.
- **Credit budget (optional toggle for meter-only plans):** Toggle *"Include monthly credit budget"* (mirrors `PlansTab`'s `includeCreditDefaults`; defaults on when a peg exists, off with `creditPolicyDefaults: null` if no peg is set). If no peg is configured or pending in the draft, toggling it on prompts the user to jump back to Step 1 and set a `$x.xx / credit` peg (no raw-credits fallback inside the wizard; raw credits remain available in Advanced Mode). When enabled: `$x.xx` allotment (live `= X credits`), billing mode (`PREPAID` / `POSTPAID`), billing period (`MONTHLY` / `QUARTERLY` / `ANNUALLY`), optional overage cap (`$x.xx`, blank = unlimited / hard stop), rollover %, alert thresholds % (default `80,95`), optional daily/weekly velocity warning & cutoff (`$x.xx`).
- **Fixed fees:** Dynamic list of base/flat fees (`BASE_FEE` / `FLAT_FEE`, cadence `MONTHLY` / `QUARTERLY` / `ANNUALLY` / `ONE_TIME`, SKU, name, `Amount ($)`).
- **Feature entitlements:** Key / type (`boolean` / `number` / `string`) / value rows (if `allowedModels` toggle was enabled in Step 1, show it as a read-only preview row merged on apply).

#### Step 4 — Meter Caps & Guardrails
- Pre-populate cap rows from meters selected/created in Step 2 (removable), plus an **+ Add cap** button with a selector listing all Step 2 meters + any other existing meter.
- If **Reuse as-is** was selected in Step 3, display the existing plan's caps read-only with a note that changing caps creates a per-client or plan-update override.
- Each cap row: meter, window (`DAY`, `WEEK`, `MONTH`, `PERIOD`), soft cap quantity, hard cap quantity, optional dimension key/value (e.g., `region` = `eu-west`), alert thresholds % (comma-separated, e.g. `75,90`), and **Enforce hard cap (429)** toggle.
- Stored into the plan's `meterCapDefaults` (or skipped cleanly if none added).

#### Step 5 — Review & Optional Client Assignment
- **Summary card:** Grouped plain-English list showing every item across Steps 1–4 with explicit action badges:
  - `Reusing` (no mutation)
  - `Will create`
  - `Will create & publish`
  - `Will update`
  Every monetary figure displays in `$x.xx` (with credit equivalents in muted helper text where relevant).
- **Optional client assignment:** Toggle (default off or collapsible): *"Assign this plan to a client now"*.
  - Mode: **Select existing client** (dropdown from `useTokenSvcOrgs()`) | **Create new client** (name + optional billing export day 1–28).
  - Toggle: **Apply plan defaults (credit policy, fees, meter caps)** (default on).
  - Optional **entitlement overrides** key/value editor (e.g., `maxSeats = 40`).
  - Optional **one-time promo credit grant** (`Amount ($)` + reason + `Actor user ID`, prefilled from optional `<SetupWizard actorUserId={...} />` prop or falling back to `CreditsSubTab`'s default UUID `'00000000-0000-4000-8000-000000000001'`). Disabled with a hint to set a credit peg in Step 1 if no peg exists or is pending.
  - Optional **issue client API key** (checkbox + key label, e.g., `production-app`).
- **Execution (`applyWizardPlan.ts`)** in strict dependency order:
  1. Credit peg (if changed/new)
  2. New LLM providers → new models → provider prices (new or missing on existing models) → credit rate cards (create draft → publish)
  3. New meters → meter rate cards (create draft → publish)
  4. Plan (create new, or skip if reusing as-is)
  5. Organization (create new, if requested) → assign plan with `applyDefaults` + `entitlementOverrides` → issue promo credit grant (with stable generated `idempotencyKey` persisted in `sessionStorage` execution state for reload-safe retry) → issue API key (if requested)
- **Progress & idempotent retry:** Track each step/item's execution record (`pending | running | done | failed`, created resource ID, error message) in `sessionStorage` alongside the draft so retry safety survives a page reload. On failure, stop dependent downstream items, display a clear `role="alert"` error showing exactly which item failed and what already succeeded, and enable **Retry remaining** (which skips every item already marked `done` and reuses stored IDs).
- **Completion screen:** Show summary of created/reused resources, link to the Plan / Org in Advanced Mode, and—if an API key was issued—display the **one-time plaintext key** with Copy button and warning (`STRINGS.apiKey.plaintextOnce`), never persisted to `sessionStorage`.

---

## 7. Error Handling, Edge Cases & Accessibility
- **No peg yet + client pricing:** Step 1 prevents publishing token rate cards without a credit peg and guides the user inline to set one (e.g., `$0.01 / credit`).
- **Rate card margin floor violation:**
  - **Setup Wizard (Step 1):** **hard-blocks** advancing when client pricing falls below the minimum markup % (clear inline error so the wizard never creates a doomed draft).
  - **Advanced Mode (`CreditPricingTab`):** **soft-warns** inline while still allowing admins to save a draft and trigger the backend's publish-time rejection (preserving Scenario 2 testing of the server guardrail). Surface exact backend error messages via `parseTokenSvcError`.
- **Duplicate slug conflicts (409):** Highlight the exact failing item with the backend message; user can step back, fix the slug, and click **Retry remaining** without re-creating earlier successful steps.
- **Model price history lookup:** When loading Step 1, never block rendering if a single model has no price; mark it `Needs provider cost` and allow inline entry.
- **Keyboard & a11y:** Stepper uses `<nav aria-label=...>` and `aria-current="step"`. All inputs have explicit associated labels, errors use `role="alert"`, color badges also include text labels (`Ready`, `Needs pricing`, `Reusing`, `Will create`), and every new view passes `axe-core` checks matching `test/components/a11y.test.tsx`.

---

## 8. Testing & Verification Plan
- **New unit tests:** `test/money/usdConfig.test.ts` covering all BigInt conversions, rounding half-up, 3+ decimal rejections, markup % ↔ bps, zero-cost edge case, `tokensPerCredit >= 1` validation, `packageSize` decimal ↔ micro, and legacy non-penny display notes.
- **New component tests:** `test/components/SetupWizard.test.tsx` covering:
  - Full 5-step happy path creating a new model, meter, plan, cap, and assigning a new client with grant + API key (asserting exact wire payloads sent to MSW handlers).
  - Select-existing reuse path (no duplicate POST calls for reused models/meters/plan).
  - Partial failure + **Retry remaining** skipping already-succeeded steps and preserving idempotency.
  - `sessionStorage` draft restore across remount and Reset clearing.
  - Plaintext API key shown on completion and absent from `sessionStorage`.
  - Markup floor validation blocking invalid client pricing.
- **Updated existing tests:** Update assertions in `CatalogTab.test.tsx`, `CreditPricingTab.test.tsx`, `MetersTab.test.tsx`, `PlansTab.test.tsx`, `CreditsSubTab.test.tsx`, `BillingTargetsTab.test.tsx`, `SystemTab.test.tsx`, `AdminConsole.test.tsx`, and `test/strings.test.ts` for `$x.xx` inputs/displays and the new `wizard` nav tab / namespace.
- **Verification commands** in `token-svc-ui-standalone`:
  - `npm run typecheck`
  - `npm run typecheck:test`
  - `npm run lint`
  - `npm test`
  - `npm run check:dist` (rebuilds `dist/` and checks package exports)

---

## 9. Left to the Builder
- Exact visual spacing, card grouping, and button placement inside each wizard step, following existing `Card`, `Button`, and Tailwind zinc/emerald/amber/red conventions in `token-svc-ui-standalone` (preflight-free CSS compatible).
- Exact client-side dry-run formula for previewing new draft meters in Step 2 (matching `token-svc-standalone`'s `PER_UNIT` / `PACKAGE` / `GRADUATED` / `VOLUME` + `includedQuantity` + `min/max` charge math in BigInt).
- Auto-slugification helper behavior (lowercase, hyphenated, stops overwriting once user edits slug manually).
- Exact MSW mock fixtures in `test/components/SetupWizard.test.tsx`.
- Whether to export `UsdInput` and `usdConfig` helpers from `src/index.ts` (optional; internal use is required).
