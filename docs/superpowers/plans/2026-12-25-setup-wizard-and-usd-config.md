# Setup Wizard & $x.xx Configuration Overhaul Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a full-stack 5-step Setup Wizard (`Select existing | Create new inline` at every step) alongside the 8 existing admin tabs in `token-svc-ui-standalone`, and standardize all money configuration inputs and displays across both the wizard and existing tabs to `$x.xx` (cents minimum).

**Architecture:** Build a pure BigInt-safe conversion module (`src/money/usdConfig.ts`) and a controlled `<UsdInput />` component shared by the 7 existing money-bearing admin tabs and the new `SetupWizard/` module. Persist wizard draft + non-secret execution state in `sessionStorage` keyed by `config.baseUrl`, and execute mutations in strict dependency order via a standalone `applyWizardPlan` runner with per-item idempotent retry. Zero backend or SDK changes.

**Tech Stack:** React 19, TypeScript 6, React Router 8, TanStack Query 5, react-hook-form 7, Tailwind CSS 4 (preflight-free `dist/styles.css`), Vitest, Testing Library, MSW 3, axe-core.

**Spec:** `docs/superpowers/specs/2026-12-25-setup-wizard-and-usd-config-design.md`

## Global Constraints

- Scope is `token-svc-ui-standalone` only; zero changes to `token-svc-standalone`, `@redbricksoftware/token-svc-sdk`, or legacy `token-svc-ui`.
- Zero floating-point money math: all conversions between `$x.xx`, cents, micro-cents, credits, and token ratios stay in `bigint` (via `parseMoneyInput`, `formatMoney`, and BigInt helpers).
- `$x.xx` (max 2 decimal places) minimum across all money config inputs and displays; reject 3+ decimal places with `STRINGS.money.tooManyDecimals`.
- Preserve `AdminConsole` index redirect (`/` → `orgs`) and all 8 existing tab routes.
- Preserve runtime `config.strings` overrides across every namespace (including the new `wizard` namespace).
- Never persist plaintext API keys in `sessionStorage`.
- Zero `axe-core` violations across updated and new components.
- Rebuild and verify committed `dist/` with `npm run check:dist`.

## Review Focus

1. Sub-penny (`$0.005`) or negative dollar inputs in non-clawback fields → rejected inline with `STRINGS.money.tooManyDecimals` / `STRINGS.money.notANumber` (or `'NEGATIVE'`), never silently truncated (Task 1).
2. Client LLM rate exceeding credit peg (`tokensPerCredit < 1`) or zero-cost provider model (`cost === 0`) → clean validation error / `—` margin without `Infinity`, `NaN`, or `0` (Task 1 & Task 2).
3. Changing the credit peg in Step 1 with selected `Ready` models → shows blast-radius warning, displays shifted effective `$/1M` rate and markup, and supports inline **Reprice** creating & publishing a bumped rate card version (e.g. `1.0` → `1.1`) (Task 4 & Task 5).
4. `allowedModels` enabled in Step 1 + `Reuse as-is` plan in Step 3 → never `PATCH`es the shared existing plan; offers one-click **Clone & customize** or merges `allowedModels` into per-client `entitlementOverrides` in Step 5 (Task 4 & Task 6).
5. Partial failure during Step 5 apply + reload (`sessionStorage` restore) → **Retry remaining** skips completed items, reuses stored resource IDs and grant `idempotencyKey`, and never stores plaintext API keys in `sessionStorage` (Task 4 & Task 7).

---

### Task 1: Shared `$x.xx` Money Conversion Layer, `<UsdInput />`, and `STRINGS` Updates

**Files:**
- Create: `src/money/usdConfig.ts`
- Create: `src/components/shared/UsdInput.tsx`
- Create: `test/money/usdConfig.test.ts`
- Modify: `src/strings.ts`
- Modify: `test/strings.test.ts`
- Modify: `src/components/admin/AdminConsole/MetersTab/TierBracketsEditor.tsx` (re-export / reuse `decimalToMicroString` from `usdConfig.ts`)

**Interfaces:**
- Consumes: `parseMoneyInput` from `src/money/parseMoneyInput.ts`; `formatMoney` from `src/money/formatMoney.ts`; `PricingModelENUM` from `src/types`.
- Produces:
  - `src/money/usdConfig.ts`:
    - `export const MICROS_PER_CENT = 1_000_000n;`
    - `export function roundDivBigInt(numer: bigint, denom: bigint): bigint`
    - `export function parseUsdToCents(raw: string, opts?: { allowNegative?: boolean }): { cents: bigint } | { error: 'NOT_A_NUMBER' | 'TOO_MANY_DECIMALS' | 'NEGATIVE' }`
    - `export function usdToCentsString(raw: string, opts?: { allowNegative?: boolean }): string | null`
    - `export function centsToUsdInput(cents: string | bigint): string`
    - `export function centsToUsdDisplay(cents: string | bigint): string`
    - `export function usdToMicroCentsString(raw: string): string | null`
    - `export function microCentsToCentsRounded(microCents: string | bigint): bigint`
    - `export function hasSubCentMicroRemainder(microCents: string | bigint): boolean`
    - `export function microCentsToUsdDisplay(microCents: string | bigint): string`
    - `export function microCentsToUsdInput(microCents: string | bigint): string`
    - `export function usdPer1MToMicroCentsPerToken(raw: string): string | null`
    - `export function microCentsPerTokenToUsdPer1MDisplay(raw: string | bigint): string`
    - `export function usdPer1MToTokensPerCredit(clientUsdPer1M: string, pegMicroCents: string | bigint): { tokensPerCredit: number; effectiveCentsPer1M: bigint } | { error: 'INVALID_USD' | 'ZERO_RATE' | 'EXCEEDS_PEG' }`
    - `export function tokensPerCreditToUsdPer1M(tokensPerCredit: number, pegMicroCents: string | bigint): bigint`
    - `export function markupPctToBps(markupPct: number): number`
    - `export function bpsToMarkupPct(bps: number): number`
    - `export function formatMarginReadout(bps: number | null): string`
    - `export function usdToCreditsString(rawUsd: string, pegMicroCents: string | bigint, opts?: { allowNegative?: boolean }): string | null`
    - `export function creditsToUsdCents(credits: string | bigint, pegMicroCents: string | bigint): bigint`
    - `export function decimalToMicroString(raw: string): string | null`
    - `export function microToDecimalString(micro: string | bigint): string`
    - `export function estimateMeterUsdCents(input: MeterEstimateInput): bigint | null` (supports `PER_UNIT`, `PACKAGE`, `GRADUATED`, `VOLUME`, `includedQuantity`, `minChargeUsd`, `maxChargeUsd`, and tier `flatFeeUsd`)
    - `export function bumpVersionString(version: string): string`
    - `export function slugify(input: string): string`
  - `src/components/shared/UsdInput.tsx`:
    - `export interface UsdInputProps { id?: string; value: string; onChange: (value: string) => void; ariaLabel?: string; placeholder?: string; required?: boolean; disabled?: boolean; allowNegative?: boolean; minCents?: bigint; className?: string; error?: string | null; }`
    - `export function UsdInput(props: UsdInputProps): JSX.Element`
  - `src/strings.ts`: updated `$x.xx` labels in `credits`, `fields`, `meters`, `catalog`, plus new `wizard` namespace.

- [ ] **Step 1: Write failing unit tests in `test/money/usdConfig.test.ts` and update `test/strings.test.ts`**

Test assertions to cover:
- `parseUsdToCents`: `'$29.00'` → `{ cents: 2900n }`, `'1,234.5'` → `{ cents: 123450n }`, `'50'` → `{ cents: 5000n }`, `'$0.005'` → `{ error: 'TOO_MANY_DECIMALS' }`, `'-5.00'` (default) → `{ error: 'NEGATIVE' }`, `'-5.00'` (`allowNegative: true`) → `{ cents: -500n }`, `'abc'` → `{ error: 'NOT_A_NUMBER' }`.
- `usdPer1MToMicroCentsPerToken('$6.25')` === `'625'`; `microCentsPerTokenToUsdPer1MDisplay('500')` === `'$5.00 / 1M'`.
- `usdPer1MToTokensPerCredit('$10.00', '1000000')` → `{ tokensPerCredit: 1000, effectiveCentsPer1M: 1000n }`.
- `usdPer1MToTokensPerCredit('$3.00', '1000000')` → `{ tokensPerCredit: 3333, effectiveCentsPer1M: 300n }`.
- `usdPer1MToTokensPerCredit('$0.00', '1000000')` → `{ error: 'ZERO_RATE' }`.
- `usdPer1MToTokensPerCredit('$15000.00', '1000000')` → `{ error: 'EXCEEDS_PEG' }`.
- `hasSubCentMicroRemainder('1350000')` === `true`; `microCentsToUsdDisplay('1350000')` === `'$0.01'`.
- `markupPctToBps(50)` === `15000`; `bpsToMarkupPct(12000)` === `20`; `formatMarginReadout(15000)` === `'+50.0% markup (1.5x · 33.3% gross margin)'`; `formatMarginReadout(null)` === `'—'`; `formatMarginReadout(Number.MAX_SAFE_INTEGER)` === `'—'`.
- `usdToCreditsString('$50.00', '1000000')` === `'5000'`; `creditsToUsdCents('5000', '1000000')` === `5000n`.
- `decimalToMicroString('10.5')` === `'10500000'`; `microToDecimalString('1000000000')` === `'1000'`.
- `estimateMeterUsdCents` matches:
  - `GRADUATED` 15,000 calls (1,000 free, next 9,000 at `$10.00`/1,000 or package, above 10,000 at `$5.00`/1,000; test exact tier math with `$0.01` & `$0.02` units) and `PER_UNIT` 2 seats at `$15.00` with `$75.00` min → `7500n`, 10 seats → `15000n`; `VOLUME` 200 hrs at `$3.00` with `$500.00` max → `50000n`; `PACKAGE` 2,500 calls at `$5.00` per `1,000` → `1500n` (ceil 3 packages).
- `bumpVersionString('1.0')` === `'1.1'`; `bumpVersionString('2.9')` === `'2.10'`; `bumpVersionString('v1')` === `'v1.1'`.
- `slugify('Claude Opus 5.6')` === `'claude-opus-5-6'`.
- In `test/strings.test.ts`, add `'wizard'` to `shippedNamespaces`.

- [ ] **Step 2: Run tests to verify failure**

Run: `npx vitest run test/money/usdConfig.test.ts test/strings.test.ts` (in `token-svc-ui-standalone`)
Expected: FAIL (missing `src/money/usdConfig.ts` and missing `'wizard'` namespace).

- [ ] **Step 3: Implement `src/money/usdConfig.ts`, `src/components/shared/UsdInput.tsx`, update `src/strings.ts` and `TierBracketsEditor.tsx`**

- Implement every function in `src/money/usdConfig.ts` using pure `bigint` math (for `parseUsdToCents`, treat `parseMoneyInput` with `allowNegative: true` first to distinguish `'NEGATIVE'` from `'NOT_A_NUMBER'` when `allowNegative` is false).
- Implement `<UsdInput />` rendering a `$` prefix adornment, `inputMode="decimal"`, blur formatting via `centsToUsdInput`, inline `role="alert"` error on `TOO_MANY_DECIMALS` / `NOT_A_NUMBER` / `NEGATIVE` / `minCents` violation.
- Update `STRINGS` labels in `src/strings.ts` for `$x.xx` units and add the `wizard` namespace (titles, 5 step labels, action badges `Reusing`, `Will create`, `Will create & publish`, `Will reprice`, button labels, warnings, completion copy).
- Replace the duplicate `decimalToMicroString` definition in `TierBracketsEditor.tsx` with a re-export/import from `usdConfig.ts`.

- [ ] **Step 4: Run tests to verify pass**

Run: `npx vitest run test/money/usdConfig.test.ts test/strings.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/money/usdConfig.ts src/components/shared/UsdInput.tsx src/strings.ts src/components/admin/AdminConsole/MetersTab/TierBracketsEditor.tsx test/money/usdConfig.test.ts test/strings.test.ts
git commit -m "feat: add BigInt USD config helpers, UsdInput, and wizard strings"
```

---

### Task 2: Advanced Mode `$x.xx` Alignment — Catalog & Credit Pricing

**Files:**
- Modify: `src/components/admin/AdminConsole/CatalogTab/ModelDetailView.tsx`
- Modify: `src/components/admin/AdminConsole/CreditPricingTab/index.tsx`
- Modify: `test/components/CatalogTab.test.tsx`
- Modify: `test/components/CreditPricingTab.test.tsx`
- Modify: `test/components/a11y.test.tsx`

**Interfaces:**
- Consumes: `usdConfig.ts` helpers and `<UsdInput />` from Task 1.
- Produces: Updated `ModelDetailView` and `CreditPricingTab` speaking `$x.xx / 1M tokens`, `$x.xx / credit`, markup %, and `$x.xx` reconciliation totals.

- [ ] **Step 1: Update failing assertions in `test/components/CatalogTab.test.tsx` and `test/components/CreditPricingTab.test.tsx`**

- `CatalogTab.test.tsx`:
  - Expect price history rows rendered as `$3.00 / 1M`, `$15.00 / 1M`, etc. (and speech audio formatted in `$x.xx / sec`).
  - Type `4.00`, `16.00`, `0.30`, `0.03` into token price fields and assert posted wire body has `inputMicroCentsPerToken: '400'`, `outputMicroCentsPerToken: '1600'`, `cacheWriteMicroCentsPerToken: '30'`, `cacheReadMicroCentsPerToken: '3'`.
  - Assert blank speech fields preserve legacy non-penny rates (`audioSecondMicroCents: '7166'`, `charMicroCents: '1500'`).
  - Assert typing `'0.005'` triggers inline `STRINGS.money.tooManyDecimals` error and keeps Submit disabled.
  - Keep empty-defaults / post-save re-disable test passing.
- `CreditPricingTab.test.tsx`:
  - Expect peg `'1350000'` displayed as `'$0.01'` with a note indicating the exact API-configured value (`hasSubCentMicroRemainder`).
  - Expect margin readout rendered via `formatMarginReadout(15000)` (`+50.0% markup (1.5x · 33.3% gross margin)`).
  - Expect reconciliation Revenue `'2025000'` and Cost `'1350000'` displayed as `'$2.03'` and `'$1.35'`.
  - Add test creating a draft rate card from `$x.xx / 1M` inputs + markup % (`50` / `20`), verifying wire payload sends computed `inPerCredit`/`outPerCredit`/`cacheReadPerCredit`/`cacheWritePerCredit`, `marginTargetBps: 15000`, `marginFloorBps: 12000`.
  - Add test verifying below-floor client pricing **soft-warns** inline in `CreditPricingTab` while still allowing draft creation (preserving Scenario 2 testing).
  - Add test verifying `EXCEEDS_PEG` displays inline error and disables submit cleanly (no `NaN`/`Infinity`).

- [ ] **Step 2: Run tests to verify failure**

Run: `npx vitest run test/components/CatalogTab.test.tsx test/components/CreditPricingTab.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `$x.xx` updates in `ModelDetailView.tsx` and `CreditPricingTab/index.tsx`**

- `ModelDetailView.tsx`: validate token/char fields with `parseUsdToCents` (`$x.xx / 1M`) and audio field with `parseUsdToCents` (`$x.xx / sec`), convert on submit via `usdPer1MToMicroCentsPerToken` / `usdToMicroCentsString`, preserving `currentSpeechRates` verbatim when left blank. Display history table in `$x.xx / 1M` (and `$x.xx / sec`).
- `CreditPricingTab/index.tsx`:
  - Peg display + `<UsdInput />` with `minCents={1n}`; sub-cent API note when `hasSubCentMicroRemainder`.
  - Rate card create form: 4 `<UsdInput />` fields (`$x.xx / 1M`), live computed `tokens/credit` + effective `$x.xx / 1M` readout underneath each field, Target markup % (default `50`) & Minimum markup % (default `20`), soft-warn when entered client price is below minimum markup floor vs selected model cost (if known). Disable create button with inline prompt if no credit peg is configured.
  - Margin readout & table columns using `formatMarginReadout`; reconciliation Revenue & Provider Cost using `microCentsToUsdDisplay`.

- [ ] **Step 4: Run tests and a11y smoke**

Run: `npx vitest run test/components/CatalogTab.test.tsx test/components/CreditPricingTab.test.tsx test/components/a11y.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/admin/AdminConsole/CatalogTab/ModelDetailView.tsx src/components/admin/AdminConsole/CreditPricingTab/index.tsx test/components/CatalogTab.test.tsx test/components/CreditPricingTab.test.tsx test/components/a11y.test.tsx
git commit -m "feat: switch Catalog and CreditPricing tabs to USD config inputs"
```

---

### Task 3: Advanced Mode `$x.xx` Alignment — Meters, Plans, Org Credits, Billing Targets & System

**Files:**
- Modify: `src/components/admin/AdminConsole/MetersTab/index.tsx`
- Modify: `src/components/admin/AdminConsole/MetersTab/TierBracketsEditor.tsx`
- Modify: `src/components/admin/AdminConsole/PlansTab/index.tsx`
- Modify: `src/components/admin/AdminConsole/OrganizationsTab/OrgDetail/CreditsSubTab.tsx`
- Modify: `src/components/admin/AdminConsole/BillingTargetsTab/index.tsx`
- Modify: `src/components/admin/AdminConsole/SystemTab/index.tsx`
- Modify: `test/components/MetersTab.test.tsx`
- Modify: `test/components/PlansTab.test.tsx`
- Modify: `test/components/CreditsSubTab.test.tsx`
- Modify: `test/components/BillingTargetsTab.test.tsx`
- Modify: `test/components/SystemTab.test.tsx`

**Interfaces:**
- Consumes: `usdConfig.ts` helpers and `<UsdInput />` from Task 1; `useCreditPeg()` from `src/hooks/admin/useCreditPeg.ts`.
- Produces: USD-aligned `MetersTab`, `TierBracketsEditor` (reused by Wizard Step 2 with `TierDraftRow` carrying `unitPriceUsd` and `flatFeeUsd` instead of micro-cents/cents), `PlansTab`, `CreditsSubTab`, `BillingTargetsTab`, `SystemTab`.

- [ ] **Step 1: Update failing assertions in `MetersTab.test.tsx`, `PlansTab.test.tsx`, `CreditsSubTab.test.tsx`, `BillingTargetsTab.test.tsx`, and `SystemTab.test.tsx`**

- `MetersTab.test.tsx`: enter `$1.00` unit price, `$5.00` min charge, `$20.00` max charge; assert wire payload sends `unitPriceMicroCents: '100000000'`, `minimumChargeCents: '500'`, `maximumChargeCents: '2000'`; assert terms table displays `incl 10 · min $5.00 · max $20.00`. (Note: preserve existing uncommitted test improvements in `MetersTab.test.tsx` when editing.)
- `PlansTab.test.tsx`: enter fee amount `99.00` → assert `amountCents: '9900'`; with default MSW peg `1000000` (`$0.01`), enter allotment `50.00` → assert `allotmentCredits: '5000'` and `= 5,000 credits` hint is shown. Add test verifying fallback to raw credits when peg endpoint returns `null`.
- `CreditsSubTab.test.tsx`: with default MSW peg `1000000`, enter grant `2.50` → assert posted `amountCredits: '250'`; enter fee `29.00` → assert `amountCents: '2900'`; test negative clawback grant `-1.00` → `'-100'`.
- `BillingTargetsTab.test.tsx`: assert submissions table shows `$150.00` (not `15000`).
- `SystemTab.test.tsx`: assert cross-org summary shows `$0.00` formatted USD for LLM, Meters, Fees (not raw `0¢`).

- [ ] **Step 2: Run tests to verify failure**

Run: `npx vitest run test/components/MetersTab.test.tsx test/components/PlansTab.test.tsx test/components/CreditsSubTab.test.tsx test/components/BillingTargetsTab.test.tsx test/components/SystemTab.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `$x.xx` updates across the 6 component files**

- `TierBracketsEditor.tsx`: switch `TierDraftRow` to `{ upToUnits: string; unitPriceUsd: string; flatFeeUsd: string }`, update `tierRowsToDtos` to convert `unitPriceUsd` via `usdToMicroCentsString` and `flatFeeUsd` via `usdToCentsString`, use `<UsdInput />`.
- `MetersTab/index.tsx`: `$x.xx` unit/package price (label switches to `Package price ($)` for `PACKAGE`), plain-unit package size (`decimalToMicroString`), `$x.xx` min/max charge, terms column formatted via `centsToUsdDisplay`.
- `PlansTab/index.tsx`: read `useCreditPeg()`; when peg exists, edit `allotmentCredits`/`overageCapCredits` in `$x.xx` with `= X credits` hint (and show plan summary table budget in `$x.xx`); fall back to raw credits when no peg. Fee defaults use `<UsdInput />`.
- `CreditsSubTab.tsx`: read `useCreditPeg()`; `CreditPolicyForm` fields use `<UsdInput />` with `= X credits` hint when peg exists (avoiding lossy overwrite on untouched fields whose raw credits don't round cleanly); grants use `<UsdInput allowNegative />`; fee schedules use `<UsdInput />` and display via `centsToUsdDisplay`.
- `BillingTargetsTab/index.tsx`: format `s.totalCents` via `centsToUsdDisplay`.
- `SystemTab/index.tsx`: format `llmTotalCents`, `meterTotalCents`, `feeTotalCents` via `centsToUsdDisplay`.

- [ ] **Step 4: Run tests and a11y smoke**

Run: `npx vitest run test/components/MetersTab.test.tsx test/components/PlansTab.test.tsx test/components/CreditsSubTab.test.tsx test/components/BillingTargetsTab.test.tsx test/components/SystemTab.test.tsx test/components/a11y.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/admin/AdminConsole/MetersTab/ src/components/admin/AdminConsole/PlansTab/index.tsx src/components/admin/AdminConsole/OrganizationsTab/OrgDetail/CreditsSubTab.tsx src/components/admin/AdminConsole/BillingTargetsTab/index.tsx src/components/admin/AdminConsole/SystemTab/index.tsx test/components/MetersTab.test.tsx test/components/PlansTab.test.tsx test/components/CreditsSubTab.test.tsx test/components/BillingTargetsTab.test.tsx test/components/SystemTab.test.tsx
git commit -m "feat: switch Meters, Plans, Credits, BillingTargets, and System tabs to USD"
```

---

### Task 4: Setup Wizard Types, `sessionStorage` Persistence & Idempotent Executor

**Files:**
- Create: `src/components/admin/AdminConsole/SetupWizard/types.ts`
- Create: `src/components/admin/AdminConsole/SetupWizard/storage.ts`
- Create: `src/components/admin/AdminConsole/SetupWizard/applyWizardPlan.ts`
- Create: `test/components/applyWizardPlan.test.ts`

**Interfaces:**
- Consumes: `usdConfig.ts` helpers, `tierRowsToDtos` from `TierBracketsEditor.tsx`, and SDK DTO types from `src/types`.
- Produces:
  - `types.ts`: `WizardStep` (`1 | 2 | 3 | 4 | 5`), `WizardModelRateDraft` (`inUsd`, `outUsd`, `cacheReadUsd`, `cacheWriteUsd`, `targetMarkupPct`, `floorMarkupPct`), `WizardModelSelection` (`modelId`, `llmSlug`, `modelSlug`, `displayName`, `mode: 'reuse' | 'configure' | 'reprice'`, `existingRateCardVersion?: string`, `providerCostDraft?`, `clientRateDraft?`), `WizardNewModelDraft`, `WizardNewMeterDraft`, `WizardFeeDraft`, `WizardEntitlementDraft`, `WizardCapDraft`, `WizardPlanDraft` (`mode: 'create' | 'reuse' | 'clone'`, `sourcePlanId?`, `slug`, `name`, `description`, `includeCreditDefaults`, `billingMode`, `billingPeriod`, `allotmentUsd`, `overageCapUsd`, `rolloverPercent`, `thresholdPercentsRaw`, `dailyWarningUsd`, `dailyCutoffUsd`, `weeklyWarningUsd`, `weeklyCutoffUsd`, `fees`, `entitlements`), `WizardClientAssignmentDraft`, `WizardDraft`, `WizardExecItemRecord` (`key`, `label`, `status: 'pending' | 'running' | 'done' | 'failed'`, `createdId?`, `error?`), `WizardExecutionState` (`items: Record<string, WizardExecItemRecord>`, `grantIdempotencyKey?: string`, `createdIds: { pegSet?: boolean; llmIdsBySlug: Record<string, string>; modelIdsByKey: Record<string, string>; rateCardIdsByKey: Record<string, string>; meterIdsBySlug: Record<string, string>; meterRateCardIdsBySlug: Record<string, string>; planId?: string; orgId?: string; planAssigned?: boolean; grantIssued?: boolean; apiKeyIssued?: boolean }`), `createEmptyDraft(): WizardDraft`, `createEmptyExecutionState(): WizardExecutionState`.
  - `storage.ts`: `wizardStorageKey(baseUrl: string): string`, `loadWizardState(baseUrl: string): { draft: WizardDraft; execution: WizardExecutionState; step: WizardStep } | null`, `saveWizardState(baseUrl: string, state: { draft: WizardDraft; execution: WizardExecutionState; step: WizardStep }): void`, `clearWizardState(baseUrl: string): void` (all guarded in `try/catch`; never accepts or stores plaintext API keys).
  - `applyWizardPlan.ts`:
    - `export interface WizardApiClients { setPeg; createLlm; createModel; setModelPrice; createCreditRateCard; publishCreditRateCard; createMeter; createMeterRateCard; publishMeterRateCard; createPlan; createOrg; assignOrgPlan; createCreditGrant; createOrgApiKey; }`
    - `export async function applyWizardPlan(args: { draft: WizardDraft; execution: WizardExecutionState; activePegMicroCents: string | null; actorUserId: string; api: WizardApiClients; onProgress: (nextExec: WizardExecutionState) => void }): Promise<{ execution: WizardExecutionState; issuedApiKeyPlaintext?: string; failedItem?: WizardExecItemRecord }>`
    - Also exports `buildAllowedModelsValue(draft: WizardDraft): string` and `effectivePlanAllowedModelsMode(draft: WizardDraft): 'none' | 'plan_entitlement' | 'client_override' | 'needs_choice'`.

- [ ] **Step 1: Write failing tests in `test/components/applyWizardPlan.test.ts`**

Test assertions to cover:
- Full dependency order: peg → llm → model → price → credit rate card draft + publish → meter → meter rate card draft + publish → plan → org → assign plan → grant → API key; returns `issuedApiKeyPlaintext` in memory only.
- Reprice mode on an existing `Ready` model creates & publishes a credit rate card with `bumpVersionString(existingRateCardVersion)` (e.g. `'1.0'` → `'1.1'`).
- Reuse-as-is plan mode skips `createPlan` and never calls any plan update; when `saveAllowedModels` is true and client assignment is enabled with `applyAllowedModelsAsClientOverride`, merges `allowedModels` into `assignOrgPlan`'s `entitlementOverrides`.
- Partial failure mid-run (e.g., `createOrg` throws 500) stops downstream items, marks `org` as `failed`, keeps earlier items `done` with stored IDs; re-running with the saved `execution` state skips every `done` item, reuses stored IDs and the same `grantIdempotencyKey`, and completes cleanly.
- `storage.ts` round-trips draft + execution state and silently handles throwing `sessionStorage` without throwing.

- [ ] **Step 2: Run tests to verify failure**

Run: `npx vitest run test/components/applyWizardPlan.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `types.ts`, `storage.ts`, and `applyWizardPlan.ts`**

Ensure every item updates `execution` and invokes `onProgress` immediately after succeeding/failing so callers can persist to `sessionStorage` before the next step runs.

- [ ] **Step 4: Run tests to verify pass**

Run: `npx vitest run test/components/applyWizardPlan.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/admin/AdminConsole/SetupWizard/types.ts src/components/admin/AdminConsole/SetupWizard/storage.ts src/components/admin/AdminConsole/SetupWizard/applyWizardPlan.ts test/components/applyWizardPlan.test.ts
git commit -m "feat: add SetupWizard types, sessionStorage state, and idempotent executor"
```

---

### Task 5: Setup Wizard Steps 1 & 2 (`Step1CreditAndModels.tsx`, `Step2Meters.tsx`)

**Files:**
- Create: `src/components/admin/AdminConsole/SetupWizard/steps/Step1CreditAndModels.tsx`
- Create: `src/components/admin/AdminConsole/SetupWizard/steps/Step2Meters.tsx`
- Create: `test/components/SetupWizardSteps12.test.tsx`

**Interfaces:**
- Consumes: `types.ts` from Task 4, `usdConfig.ts` & `<UsdInput />` from Task 1, `TierBracketsEditor` from Task 3, existing hooks (`useCreditPeg`, `useCatalogLlms`, `useCatalogModels`, `useCreditRateCards`, `useModelPriceHistory`, `useMeters`, `useMeterRateCards`, `useSimulateMeterRateCard`).
- Produces:
  - `export function Step1CreditAndModels(props: { draft: WizardDraft; onChange: (patch: Partial<WizardDraft>) => void; onNext: () => void }): JSX.Element`
  - `export function Step2Meters(props: { draft: WizardDraft; onChange: (patch: Partial<WizardDraft>) => void; onBack: () => void; onNext: () => void }): JSX.Element`

- [ ] **Step 1: Write failing tests in `test/components/SetupWizardSteps12.test.tsx`**

Test assertions to cover:
- Step 1 shows current peg, lets user toggle "Set new" peg and displays blast-radius warning callout when existing published rate cards exist.
- Step 1 groups models by provider with `Ready`, `Needs client pricing`, and `Needs provider cost` badges.
- Selecting a `Ready` model and toggling **Reprice** displays the shifted effective `$x.xx / 1M` rate & markup at the pending peg, lets user click `2x` quick multiplier, and records `mode: 'reprice'` in draft.
- Entering client pricing below the minimum markup floor **hard-blocks** `Next` with an inline `role="alert"` error.
- Step 1 "+ Add new model" supports adding a new provider inline + model with `$x.xx / 1M` costs/client pricing.
- Step 2 lists existing meters for selection, runs server simulator on an existing meter, and lets user add a new draft meter with live client-side dry-run `$x.xx` preview (including `GRADUATED`/`PACKAGE`/`PER_UNIT` with min/max charge).

- [ ] **Step 2: Run tests to verify failure**

Run: `npx vitest run test/components/SetupWizardSteps12.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `Step1CreditAndModels.tsx` and `Step2Meters.tsx`**

- Use `model.currentPrice` if present; fetch `useModelPriceHistory` lazily only when an expanded/selected model lacks `currentPrice`.
- Hard-block `Next` in Step 1 if any selected/added model lacks valid required costs, exceeds the peg, or falls below `floorMarkupPct`.
- Reuse `TierBracketsEditor` in Step 2 and auto-slugify display names until manually edited.

- [ ] **Step 4: Run tests to verify pass**

Run: `npx vitest run test/components/SetupWizardSteps12.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/admin/AdminConsole/SetupWizard/steps/Step1CreditAndModels.tsx src/components/admin/AdminConsole/SetupWizard/steps/Step2Meters.tsx test/components/SetupWizardSteps12.test.tsx
git commit -m "feat: add SetupWizard Steps 1 (credit/models) and 2 (meters)"
```

---

### Task 6: Setup Wizard Steps 3, 4 & 5 (`Step3PlanAndFees.tsx`, `Step4Caps.tsx`, `Step5ReviewAndAssign.tsx`)

**Files:**
- Create: `src/components/admin/AdminConsole/SetupWizard/steps/Step3PlanAndFees.tsx`
- Create: `src/components/admin/AdminConsole/SetupWizard/steps/Step4Caps.tsx`
- Create: `src/components/admin/AdminConsole/SetupWizard/steps/Step5ReviewAndAssign.tsx`
- Create: `test/components/SetupWizardSteps345.test.tsx`

**Interfaces:**
- Consumes: `types.ts`, `buildAllowedModelsValue`, `effectivePlanAllowedModelsMode` from Task 4; `usdConfig.ts` & `<UsdInput />` from Task 1; `usePlans`, `useMeters`, `useTokenSvcOrgs`.
- Produces:
  - `export function Step3PlanAndFees(props: { draft: WizardDraft; activePegMicroCents: string | null; onChange: (patch: Partial<WizardDraft>) => void; onBack: () => void; onJumpToStep: (step: WizardStep) => void; onNext: () => void }): JSX.Element`
  - `export function Step4Caps(props: { draft: WizardDraft; onChange: (patch: Partial<WizardDraft>) => void; onBack: () => void; onNext: () => void }): JSX.Element`
  - `export function Step5ReviewAndAssign(props: { draft: WizardDraft; execution: WizardExecutionState; activePegMicroCents: string | null; actorUserId: string; isApplying: boolean; issuedApiKeyPlaintext?: string; onChange: (patch: Partial<WizardDraft>) => void; onBack: () => void; onJumpToStep: (step: WizardStep) => void; onApply: () => void; onReset: () => void; basePath?: string }): JSX.Element`

- [ ] **Step 1: Write failing tests in `test/components/SetupWizardSteps345.test.tsx`**

Test assertions to cover:
- Step 3 supports **Create new**, **Reuse as-is**, and **Clone & customize** (copies existing plan defaults into editable draft with `-copy` slug).
- Step 3 optional credit budget toggle: when `activePegMicroCents` is `null` and no pending peg is set, toggling on shows a prompt with a button jumping back to Step 1 (no raw-credits fallback).
- Step 3 with `saveAllowedModels: true` AND `Reuse as-is`: shows inline notice explaining the shared plan won't be modified, with a one-click **Clone & customize** button and checkbox to apply `allowedModels` as a per-client override in Step 5.
- Step 4 pre-populates selected/created Step 2 meters as cap rows and lets user add caps for any existing meter with window, soft/hard, dimension key/value, thresholds %, and 429 enforcement. Shows read-only view when `Reuse as-is`.
- Step 5 renders grouped plain-English summary with `Reusing`, `Will create`, `Will create & publish`, `Will reprice` badges in `$x.xx`; optional client assignment with editable `Actor user ID`, promo grant, entitlement overrides, and API key label; **Retry remaining** when an item failed; completion card with one-time copyable plaintext API key.

- [ ] **Step 2: Run tests to verify failure**

Run: `npx vitest run test/components/SetupWizardSteps345.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `Step3PlanAndFees.tsx`, `Step4Caps.tsx`, and `Step5ReviewAndAssign.tsx`**

- [ ] **Step 4: Run tests to verify pass**

Run: `npx vitest run test/components/SetupWizardSteps345.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/admin/AdminConsole/SetupWizard/steps/Step3PlanAndFees.tsx src/components/admin/AdminConsole/SetupWizard/steps/Step4Caps.tsx src/components/admin/AdminConsole/SetupWizard/steps/Step5ReviewAndAssign.tsx test/components/SetupWizardSteps345.test.tsx
git commit -m "feat: add SetupWizard Steps 3 (plan/fees), 4 (caps), and 5 (review/assign)"
```

---

### Task 7: Assemble `<SetupWizard />`, Mount in `AdminConsole`, Public Export, Integration + a11y Tests & `dist/` Build

**Files:**
- Create: `src/components/admin/AdminConsole/SetupWizard/index.tsx`
- Create: `test/components/SetupWizard.test.tsx`
- Modify: `src/components/admin/AdminConsole/index.tsx`
- Modify: `src/index.ts`
- Modify: `test/components/AdminConsole.test.tsx`
- Modify: `test/components/a11y.test.tsx`

**Interfaces:**
- Consumes: `types.ts`, `storage.ts`, `applyWizardPlan.ts`, Steps 1–5, and existing mutation/query hooks from `src/hooks/admin/*`.
- Produces:
  - `export interface SetupWizardProps { basePath?: string; actorUserId?: string; className?: string; }`
  - `export function SetupWizard(props: SetupWizardProps): JSX.Element` (exported from `src/index.ts` and mounted at `${basePath}/wizard` in `AdminConsole`).

- [ ] **Step 1: Write failing tests in `test/components/SetupWizard.test.tsx`, `test/components/AdminConsole.test.tsx`, and `test/components/a11y.test.tsx`**

Test assertions to cover:
- `AdminConsole.test.tsx`: `Setup Wizard` link appears as the first item in top nav; `/` still redirects to `/orgs`; `/wizard` renders the stepper.
- `SetupWizard.test.tsx`:
  - Full 5-step happy path creating a new provider/model, meter, plan, cap, and assigning a new client with promo grant + API key; asserts exact wire payloads sent to MSW.
  - Select-existing reuse path: zero duplicate POST calls for reused models/meters/plan.
  - Partial failure + remount (simulating reload from `sessionStorage`) + **Retry remaining** skips completed items, preserves `grantIdempotencyKey`, and completes cleanly.
  - Reset clears draft and execution state from `sessionStorage`.
  - Plaintext API key renders on completion with copy warning and is **never** present in `sessionStorage`.
- `a11y.test.tsx`: `<SetupWizard />` has zero `axe-core` violations.

- [ ] **Step 2: Run tests to verify failure**

Run: `npx vitest run test/components/SetupWizard.test.tsx test/components/AdminConsole.test.tsx test/components/a11y.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `SetupWizard/index.tsx`, mount in `AdminConsole/index.tsx`, export from `src/index.ts`**

- Wire all TanStack Query mutations (`useSetCreditPeg`, `useCreateLlm`, `useCreateModel`, `useSetModelPrice`, `useCreateCreditRateCard`, `usePublishCreditRateCard`, `useCreateMeter`, `useCreateMeterRateCard`, `usePublishMeterRateCard`, `useCreatePlan`, `useCreateOrg`, `useAssignOrgPlan`, `useCreateOrgCreditGrant`, `useCreateOrgApiKey`) into `applyWizardPlan` — note that model-scoped / org-scoped hooks take IDs at hook call time, so for newly created IDs pass `http` + `routes` from `useTokenSvc()` directly inside `WizardApiClients` and invalidate affected query keys in `queryClient` on completion/error.
- Render `<nav aria-label={STRINGS.wizard.stepsNavLabel}>` stepper with `aria-current="step"`, clickable completed steps, and **Start over / Reset** button.
- Default `actorUserId` prop to `'00000000-0000-4000-8000-000000000001'`.
- Keep `AdminConsole` index route redirecting to `orgs`.

- [ ] **Step 4: Run full verification suite & `dist/` build check**

Run (in `token-svc-ui-standalone`):
```bash
npm run typecheck && npm run typecheck:test && npm run lint && npm test && npm run check:dist
```
Expected: All exit 0; note `check:dist` checks `git status --porcelain -- dist` so run `npm run build && node scripts/check-exports.mjs` during verification, then commit updated `dist/` together with the code and re-run `npm run check:dist` after committing.

- [ ] **Step 5: Commit**

```bash
git add src/components/admin/AdminConsole/SetupWizard/index.tsx src/components/admin/AdminConsole/index.tsx src/index.ts test/components/SetupWizard.test.tsx test/components/AdminConsole.test.tsx test/components/a11y.test.tsx dist/
git commit -m "feat: mount SetupWizard in AdminConsole, export publicly, and rebuild dist"
```
