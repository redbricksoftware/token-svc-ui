import { parseTokenSvcError } from '../../../../errors/parseTokenSvcError';
import {
  METER_UNIT_PRICE_MAX_DECIMALS,
  MICROS_PER_CENT,
  bumpVersionString,
  decimalToMicroString,
  markupPctToBps,
  parseUsdToCents,
  parseUsdToMicroCents,
  roundDivBigInt,
  slugify,
  usdParseErrorMessage,
  usdPer1MToMicroCentsPerToken,
  usdPer1MToTokensPerCredit,
} from '../../../../money/usdConfig';
import {
  BillingModeENUM,
  PricingModelENUM,
  type AssignOrgPlanDTO,
  type CreateCreditGrantDTO,
  type CreateCreditRateCardDTO,
  type CreateLlmDTO,
  type CreateMeterDTO,
  type CreateMeterRateCardDTO,
  type CreateModelDTO,
  type CreateOrgApiKeyDTO,
  type CreateOrgDTO,
  type CreatePlanDTO,
  type CreditRateCardDTO,
  type EntitlementValue,
  type LlmRowDTO,
  type MeterDTO,
  type MeterRateCardDTO,
  type ModelPriceRowDTO,
  type ModelRowDTO,
  type OrgApiKeyIssuedDTO,
  type OrgRowDTO,
  type PlanDTO,
  type PlanFeeDefaultDTO,
  type PlanMeterCapDefaultDTO,
  type PublishCreditRateCardDTO,
  type SdkEntitlementValue,
  type SetCreditPegDTO,
  type SetModelPriceDTO,
  type UpdateOrgDTO,
} from '../../../../types';
import { tierRowsToDtos } from '../MetersTab/TierBracketsEditor';
import {
  isAiEnabled,
  type WizardClientRateDraft,
  type WizardDraft,
  type WizardEntitlementDraft,
  type WizardExecItemRecord,
  type WizardExecutionState,
  type WizardProviderCostDraft,
} from './types';

export interface WizardApiClients {
  setPeg: (body: SetCreditPegDTO) => Promise<{ creditValueMicroCents: string }>;
  createLlm: (body: CreateLlmDTO) => Promise<LlmRowDTO>;
  createModel: (body: CreateModelDTO) => Promise<ModelRowDTO>;
  setModelPrice: (modelId: string, body: SetModelPriceDTO) => Promise<ModelPriceRowDTO>;
  createCreditRateCard: (body: CreateCreditRateCardDTO) => Promise<CreditRateCardDTO>;
  publishCreditRateCard: (id: string, body: PublishCreditRateCardDTO) => Promise<unknown>;
  createMeter: (body: CreateMeterDTO) => Promise<MeterDTO>;
  createMeterRateCard: (meterId: string, body: CreateMeterRateCardDTO) => Promise<MeterRateCardDTO>;
  publishMeterRateCard: (id: string) => Promise<unknown>;
  createPlan: (body: CreatePlanDTO) => Promise<PlanDTO>;
  createOrg: (body: CreateOrgDTO) => Promise<OrgRowDTO>;
  updateOrg?: (orgId: string, body: UpdateOrgDTO) => Promise<OrgRowDTO>;
  assignOrgPlan: (orgId: string, body: AssignOrgPlanDTO) => Promise<unknown>;
  createCreditGrant: (orgId: string, body: CreateCreditGrantDTO) => Promise<unknown>;
  createOrgApiKey: (orgId: string, body: CreateOrgApiKeyDTO) => Promise<OrgApiKeyIssuedDTO>;
}

export function buildAllowedModelsValue(draft: WizardDraft): string {
  if (!isAiEnabled(draft)) return '';
  const keys = [
    ...draft.selectedModels.map((m) => `${m.llmSlug}/${m.modelSlug}`),
    ...draft.newModels.map((m) => `${m.llmSlug.trim()}/${m.modelSlug.trim()}`),
  ].filter((k) => k !== '/' && !k.startsWith('/') && !k.endsWith('/'));
  return Array.from(new Set(keys)).join(',');
}

export function effectivePlanAllowedModelsMode(
  draft: WizardDraft,
): 'none' | 'plan_entitlement' | 'client_override' | 'needs_choice' {
  if (!isAiEnabled(draft) || !draft.saveAllowedModels || draft.plan.mode === 'skip') return 'none';
  if (draft.plan.mode !== 'reuse') return 'plan_entitlement';
  if (draft.clientAssignment.enabled && draft.clientAssignment.applyAllowedModelsAsClientOverride) {
    return 'client_override';
  }
  return 'needs_choice';
}

function parseEntitlementDrafts(rows: WizardEntitlementDraft[]): Record<string, EntitlementValue> {
  const out: Record<string, EntitlementValue> = {};
  for (const r of rows) {
    const key = r.key.trim();
    if (!key) continue;
    if (r.kind === 'boolean') out[key] = r.value === 'true';
    else if (r.kind === 'number') {
      const n = Number(r.value);
      if (Number.isFinite(n)) out[key] = n;
    } else if (r.kind === 'multi_select') {
      out[key] = Array.from(new Set(r.selectedValues ?? []));
    } else {
      out[key] = r.value;
    }
  }
  return out;
}

function requireUsdCents(raw: string, label: string, opts?: { allowNegative?: boolean }): bigint {
  const parsed = parseUsdToCents(raw, opts);
  if ('error' in parsed) {
    throw new Error(`${label}: ${usdParseErrorMessage(parsed.error)}`);
  }
  return parsed.cents;
}

function optionalUsdCentsString(raw: string, label: string): string | null {
  if (!raw.trim()) return null;
  return requireUsdCents(raw, label).toString();
}

function optionalUsdCreditsString(raw: string, label: string, pegMicroCents: string): string | null {
  if (!raw.trim()) return null;
  const cents = requireUsdCents(raw, label);
  return roundDivBigInt(cents * MICROS_PER_CENT, BigInt(pegMicroCents)).toString();
}

function parseThresholds(raw: string): number[] {
  return raw
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= 100);
}

function buildProviderPricePayload(cost: WizardProviderCostDraft): SetModelPriceDTO {
  const inMicro = usdPer1MToMicroCentsPerToken(cost.inUsd);
  const outMicro = usdPer1MToMicroCentsPerToken(cost.outUsd);
  const crMicro = usdPer1MToMicroCentsPerToken(cost.cacheReadUsd);
  const cwMicro = usdPer1MToMicroCentsPerToken(cost.cacheWriteUsd);
  if (!inMicro || !outMicro || !crMicro || !cwMicro) {
    throw new Error('Invalid provider cost USD / 1M values.');
  }
  return {
    inputMicroCentsPerToken: inMicro,
    outputMicroCentsPerToken: outMicro,
    cacheReadMicroCentsPerToken: crMicro,
    cacheWriteMicroCentsPerToken: cwMicro,
  };
}

function buildCreditRateCardPayload(
  slug: string,
  version: string,
  llmSlug: string,
  modelSlug: string,
  rate: WizardClientRateDraft,
  pegMicroCents: string,
): CreateCreditRateCardDTO {
  const rIn = usdPer1MToTokensPerCredit(rate.inUsd.trim() || '0.00', pegMicroCents, { allowZero: true });
  const rOut = usdPer1MToTokensPerCredit(rate.outUsd.trim() || '0.00', pegMicroCents, { allowZero: true });
  const rCr = usdPer1MToTokensPerCredit(rate.cacheReadUsd.trim() || '0.00', pegMicroCents, { allowZero: true });
  const rCw = usdPer1MToTokensPerCredit(rate.cacheWriteUsd.trim() || '0.00', pegMicroCents, { allowZero: true });
  if ('error' in rIn || 'error' in rOut || 'error' in rCr || 'error' in rCw) {
    throw new Error('Invalid client token rates for current credit-to-currency ratio.');
  }
  const targetMarkup = Number(rate.targetMarkupPct || '50');
  const floorMarkup = Number(rate.floorMarkupPct || '20');
  return {
    slug,
    version,
    llmSlug,
    modelSlug,
    inPerCredit: rIn.tokensPerCredit,
    outPerCredit: rOut.tokensPerCredit,
    cacheReadPerCredit: rCr.tokensPerCredit,
    cacheWritePerCredit: rCw.tokensPerCredit,
    marginTargetBps: markupPctToBps(targetMarkup),
    marginFloorBps: markupPctToBps(floorMarkup),
  };
}

function makeIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `wiz-grant-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function errorMessage(err: unknown): string {
  const parsed = parseTokenSvcError(err);
  if (parsed.message) return parsed.message;
  if (err instanceof Error && err.message) return err.message;
  return 'Request failed';
}

function cloneExec(exec: WizardExecutionState): WizardExecutionState {
  return {
    ...exec,
    items: { ...exec.items },
    createdIds: {
      ...exec.createdIds,
      llmIdsBySlug: { ...exec.createdIds.llmIdsBySlug },
      modelIdsByKey: { ...exec.createdIds.modelIdsByKey },
      rateCardIdsByKey: { ...exec.createdIds.rateCardIdsByKey },
      rateCardRevisionsByKey: { ...exec.createdIds.rateCardRevisionsByKey },
      meterIdsBySlug: { ...exec.createdIds.meterIdsBySlug },
      meterRateCardIdsBySlug: { ...exec.createdIds.meterRateCardIdsBySlug },
    },
  };
}

export async function applyWizardPlan(args: {
  draft: WizardDraft;
  execution: WizardExecutionState;
  activePegMicroCents: string | null;
  actorUserId: string;
  api: WizardApiClients;
  onProgress: (nextExec: WizardExecutionState) => void;
}): Promise<{
  execution: WizardExecutionState;
  issuedApiKeyPlaintext?: string;
  failedItem?: WizardExecItemRecord;
}> {
  const { draft, actorUserId, api, onProgress } = args;
  let exec = cloneExec(args.execution);
  let effectivePeg = args.activePegMicroCents;
  let issuedApiKeyPlaintext: string | undefined;

  function emit(next: WizardExecutionState) {
    exec = next;
    onProgress(next);
  }

  async function runItem<T>(
    key: string,
    label: string,
    fn: () => Promise<T>,
    onSuccess: (val: T, next: WizardExecutionState) => void,
  ): Promise<{ ok: true; value: T } | { ok: false; failed: WizardExecItemRecord }> {
    const running = cloneExec(exec);
    running.items[key] = { key, label, status: 'running' };
    emit(running);
    try {
      const value = await fn();
      const done = cloneExec(exec);
      done.items[key] = { key, label, status: 'done' };
      onSuccess(value, done);
      emit(done);
      return { ok: true, value };
    } catch (err) {
      const failedRecord: WizardExecItemRecord = {
        key,
        label,
        status: 'failed',
        error: errorMessage(err),
      };
      const failed = cloneExec(exec);
      failed.items[key] = failedRecord;
      emit(failed);
      return { ok: false, failed: failedRecord };
    }
  }

  // 1. Credit-to-currency ratio
  if (draft.pegMode === 'set') {
    let pegMicro: string;
    try {
      const pegCents = requireUsdCents(draft.pendingPegUsd, 'Credit-to-currency ratio');
      if (pegCents < 1n) throw new Error('Credit-to-currency ratio must be at least $0.01.');
      pegMicro = (pegCents * MICROS_PER_CENT).toString();
    } catch (err) {
      const failed: WizardExecItemRecord = {
        key: 'peg',
        label: 'Set credit-to-currency ratio',
        status: 'failed',
        error: errorMessage(err),
      };
      const next = cloneExec(exec);
      next.items.peg = failed;
      emit(next);
      return { execution: exec, failedItem: failed };
    }
    effectivePeg = pegMicro;
    if (exec.items.peg?.status !== 'done') {
      const res = await runItem(
        'peg',
        `Set credit-to-currency ratio to $${draft.pendingPegUsd} / credit`,
        () => api.setPeg({ creditValueMicroCents: pegMicro, effectiveFrom: new Date().toISOString() }),
        (_v, next) => {
          next.createdIds.pegSet = true;
        },
      );
      if (!res.ok) return { execution: exec, failedItem: res.failed };
    }
  }

  // 2. New providers, new models, provider prices, credit rate cards
  if (isAiEnabled(draft)) {
    for (const np of draft.newProviders ?? []) {
      const slug = np.slug.trim();
      if (!slug) continue;
      const llmKey = `llm:${slug}`;
      if (exec.items[llmKey]?.status !== 'done') {
        const res = await runItem(
          llmKey,
          `Create provider ${np.displayName.trim() || slug}`,
          () => api.createLlm({ slug, displayName: np.displayName.trim() || slug }),
          (val, next) => {
            next.createdIds.llmIdsBySlug[slug] = val.id;
            next.items[llmKey]!.createdId = val.id;
          },
        );
        if (!res.ok) return { execution: exec, failedItem: res.failed };
      }
    }

    for (const nm of draft.newModels) {
      const llmSlug = nm.llmSlug.trim();
      const modelSlug = nm.modelSlug.trim();
      const modelKey = `${llmSlug}/${modelSlug}`;

      if (nm.llmMode === 'new') {
        const llmKey = `llm:${llmSlug}`;
        if (exec.items[llmKey]?.status !== 'done') {
          const res = await runItem(
            llmKey,
            `Create provider ${nm.llmDisplayName || llmSlug}`,
            () => api.createLlm({ slug: llmSlug, displayName: nm.llmDisplayName.trim() || llmSlug }),
            (val, next) => {
              next.createdIds.llmIdsBySlug[llmSlug] = val.id;
              next.items[llmKey]!.createdId = val.id;
            },
          );
          if (!res.ok) return { execution: exec, failedItem: res.failed };
        }
      }

      const mKey = `model:${modelKey}`;
      let modelId = exec.createdIds.modelIdsByKey[modelKey];
      if (exec.items[mKey]?.status !== 'done' || !modelId) {
        const res = await runItem(
          mKey,
          `Create model ${nm.modelDisplayName || modelSlug}`,
          () => api.createModel({ llmSlug, slug: modelSlug, displayName: nm.modelDisplayName.trim() || modelSlug }),
          (val, next) => {
            next.createdIds.modelIdsByKey[modelKey] = val.id;
            next.items[mKey]!.createdId = val.id;
          },
        );
        if (!res.ok) return { execution: exec, failedItem: res.failed };
        modelId = res.value.id;
      }

      const pKey = `price:${modelKey}`;
      if (exec.items[pKey]?.status !== 'done') {
        const res = await runItem(
          pKey,
          `Set provider cost for ${nm.modelDisplayName || modelSlug}`,
          () => api.setModelPrice(modelId, buildProviderPricePayload(nm.providerCost)),
          () => {},
        );
        if (!res.ok) return { execution: exec, failedItem: res.failed };
      }

      const rcSlug = nm.clientRate.rateCardSlug?.trim() || `${llmSlug}-${modelSlug}-card`;
      const rcKey = `crc:${modelKey}`;
      let rcId = exec.createdIds.rateCardIdsByKey[modelKey];
      let rcRev = exec.createdIds.rateCardRevisionsByKey[modelKey] ?? 1;
      if (exec.items[rcKey]?.status !== 'done' || !rcId) {
        if (!effectivePeg) {
          const failed: WizardExecItemRecord = {
            key: rcKey,
            label: `Create rate card for ${modelSlug}`,
            status: 'failed',
            error: 'Credit value ($ / credit) is required before creating token rate cards.',
          };
          const next = cloneExec(exec);
          next.items[rcKey] = failed;
          emit(next);
          return { execution: exec, failedItem: failed };
        }
        const res = await runItem(
          rcKey,
          `Create client rate card ${rcSlug}@1.0`,
          () =>
            api.createCreditRateCard(
              buildCreditRateCardPayload(rcSlug, '1.0', llmSlug, modelSlug, nm.clientRate, effectivePeg!),
            ),
          (val, next) => {
            next.createdIds.rateCardIdsByKey[modelKey] = val.id;
            next.createdIds.rateCardRevisionsByKey[modelKey] = val.revision;
            next.items[rcKey]!.createdId = val.id;
          },
        );
        if (!res.ok) return { execution: exec, failedItem: res.failed };
        rcId = res.value.id;
        rcRev = res.value.revision;
      }

      const pubKey = `crc-pub:${modelKey}`;
      if (exec.items[pubKey]?.status !== 'done') {
        const res = await runItem(
          pubKey,
          `Publish client rate card ${rcSlug}@1.0`,
          () => api.publishCreditRateCard(rcId, { expectedRevision: rcRev }),
          () => {},
        );
        if (!res.ok) return { execution: exec, failedItem: res.failed };
      }
    }

    for (const sel of draft.selectedModels) {
      const modelKey = `${sel.llmSlug}/${sel.modelSlug}`;

      if (sel.providerCostDraft) {
        const pKey = `price:${modelKey}`;
        if (exec.items[pKey]?.status !== 'done') {
          const res = await runItem(
            pKey,
            `Set vendor cost for ${sel.displayName}`,
            () => api.setModelPrice(sel.modelId, buildProviderPricePayload(sel.providerCostDraft!)),
            () => {},
          );
          if (!res.ok) return { execution: exec, failedItem: res.failed };
        }
      }

      if (sel.mode !== 'reuse' && sel.clientRateDraft) {
        const rcSlug = sel.clientRateDraft.rateCardSlug?.trim() || sel.existingRateCardSlug || `${sel.llmSlug}-${sel.modelSlug}-card`;
        const version =
          sel.mode === 'reprice' && sel.existingRateCardVersion && rcSlug === sel.existingRateCardSlug
            ? bumpVersionString(sel.existingRateCardVersion)
            : '1.0';
        const rcKey = `crc:${modelKey}`;
        let rcId = exec.createdIds.rateCardIdsByKey[modelKey];
        let rcRev = exec.createdIds.rateCardRevisionsByKey[modelKey] ?? 1;
        if (exec.items[rcKey]?.status !== 'done' || !rcId) {
          if (!effectivePeg) {
            const failed: WizardExecItemRecord = {
              key: rcKey,
              label: `Create rate card for ${sel.modelSlug}`,
              status: 'failed',
              error: 'Credit-to-currency ratio ($ / credit) is required before creating token rate cards.',
            };
            const next = cloneExec(exec);
            next.items[rcKey] = failed;
            emit(next);
            return { execution: exec, failedItem: failed };
          }
          const res = await runItem(
            rcKey,
            `${sel.mode === 'reprice' ? 'Reprice' : 'Create'} rate card ${rcSlug}@${version}`,
            () =>
              api.createCreditRateCard(
                buildCreditRateCardPayload(rcSlug, version, sel.llmSlug, sel.modelSlug, sel.clientRateDraft!, effectivePeg!),
              ),
            (val, next) => {
              next.createdIds.rateCardIdsByKey[modelKey] = val.id;
              next.createdIds.rateCardRevisionsByKey[modelKey] = val.revision;
              next.items[rcKey]!.createdId = val.id;
            },
          );
          if (!res.ok) return { execution: exec, failedItem: res.failed };
          rcId = res.value.id;
          rcRev = res.value.revision;
        }

        const pubKey = `crc-pub:${modelKey}`;
        if (exec.items[pubKey]?.status !== 'done') {
          const res = await runItem(
            pubKey,
            `Publish rate card ${rcSlug}@${version}`,
            () => api.publishCreditRateCard(rcId, { expectedRevision: rcRev }),
            () => {},
          );
          if (!res.ok) return { execution: exec, failedItem: res.failed };
        }
      }

      for (const extra of sel.extraRateCards ?? []) {
        const extraSlug = extra.slug.trim();
        if (!extraSlug) continue;
        const extraVersion = extra.existingVersion ? bumpVersionString(extra.existingVersion) : '1.0';
        const extraKey = `${modelKey}:${extraSlug}`;
        const rcKey = `crc:${extraKey}`;
        let rcId = exec.createdIds.rateCardIdsByKey[extraKey];
        let rcRev = exec.createdIds.rateCardRevisionsByKey[extraKey] ?? 1;
        if (exec.items[rcKey]?.status !== 'done' || !rcId) {
          if (!effectivePeg) {
            const failed: WizardExecItemRecord = {
              key: rcKey,
              label: `Create pricing profile ${extraSlug}`,
              status: 'failed',
              error: 'Credit-to-currency ratio ($ / credit) is required before creating token rate cards.',
            };
            const next = cloneExec(exec);
            next.items[rcKey] = failed;
            emit(next);
            return { execution: exec, failedItem: failed };
          }
          const res = await runItem(
            rcKey,
            `Create pricing profile ${extraSlug}@${extraVersion}`,
            () =>
              api.createCreditRateCard(
                buildCreditRateCardPayload(extraSlug, extraVersion, sel.llmSlug, sel.modelSlug, extra.rate, effectivePeg!),
              ),
            (val, next) => {
              next.createdIds.rateCardIdsByKey[extraKey] = val.id;
              next.createdIds.rateCardRevisionsByKey[extraKey] = val.revision;
              next.items[rcKey]!.createdId = val.id;
            },
          );
          if (!res.ok) return { execution: exec, failedItem: res.failed };
          rcId = res.value.id;
          rcRev = res.value.revision;
        }

        const pubKey = `crc-pub:${extraKey}`;
        if (exec.items[pubKey]?.status !== 'done') {
          const res = await runItem(
            pubKey,
            `Publish pricing profile ${extraSlug}@${extraVersion}`,
            () => api.publishCreditRateCard(rcId, { expectedRevision: rcRev }),
            () => {},
          );
          if (!res.ok) return { execution: exec, failedItem: res.failed };
        }
      }
    }
  }

  // 3. New meters + rate cards + publish
  for (const m of draft.newMeters) {
    const slug = m.slug.trim();
    const mKey = `meter:${slug}`;
    let meterId = exec.createdIds.meterIdsBySlug[slug];
    if (exec.items[mKey]?.status !== 'done' || !meterId) {
      const res = await runItem(
        mKey,
        `Create meter ${m.displayName || slug}`,
        () =>
          api.createMeter({
            slug,
            displayName: m.displayName.trim() || slug,
            unit: m.unit.trim() || 'unit',
            aggregation: m.aggregation,
          }),
        (val, next) => {
          next.createdIds.meterIdsBySlug[slug] = val.id;
          next.items[mKey]!.createdId = val.id;
        },
      );
      if (!res.ok) return { execution: exec, failedItem: res.failed };
      meterId = res.value.id;
    }

    const rcKey = `mrc:${slug}`;
    let mrcId = exec.createdIds.meterRateCardIdsBySlug[slug];
    if (exec.items[rcKey]?.status !== 'done' || !mrcId) {
      const res = await runItem(
        rcKey,
        `Create meter rate card for ${slug}`,
        () => {
          const isGraduated = m.pricingModel === PricingModelENUM.GRADUATED;
          const isTiered = isGraduated || m.pricingModel === PricingModelENUM.VOLUME;
          if (
            m.pricePerUnits !== undefined &&
            (!Number.isInteger(m.pricePerUnits) || m.pricePerUnits < 1 || m.pricePerUnits > 1_000_000)
          ) {
            throw new Error(`Invalid price-per-units value (${String(m.pricePerUnits)}) for meter ${slug}.`);
          }
          const pricePerUnits = m.pricePerUnits ?? 1;
          let unitPriceMicroCents = '0';
          if (!isTiered) {
            const rawUnit = m.unitPriceUsd.trim() === '' ? '0' : m.unitPriceUsd;
            if (m.pricingModel === PricingModelENUM.PER_UNIT) {
              const unitParsed = parseUsdToMicroCents(rawUnit, { maxDecimals: METER_UNIT_PRICE_MAX_DECIMALS });
              if ('error' in unitParsed) {
                throw new Error(
                  `Unit price: ${usdParseErrorMessage(unitParsed.error, METER_UNIT_PRICE_MAX_DECIMALS)}`,
                );
              }
              unitPriceMicroCents = roundDivBigInt(unitParsed.microCents, BigInt(pricePerUnits)).toString();
            } else {
              const unitCents = requireUsdCents(rawUnit, 'Unit price');
              unitPriceMicroCents = (unitCents * MICROS_PER_CENT).toString();
            }
          }
          let pkgMicro: string | null = null;
          if (m.pricingModel === PricingModelENUM.PACKAGE) {
            pkgMicro = decimalToMicroString(m.packageSize);
            if (!pkgMicro || BigInt(pkgMicro) <= 0n) {
              throw new Error('Package size must be greater than 0.');
            }
          }
          const minCents = optionalUsdCentsString(m.minChargeUsd, 'Min charge');
          const maxCents = optionalUsdCentsString(m.maxChargeUsd, 'Max charge');
          return api.createMeterRateCard(meterId, {
            version: '1.0',
            pricingModel: m.pricingModel,
            unitPriceMicroCents,
            packageSizeMicro: pkgMicro,
            ...(!isGraduated && m.includedQuantity.trim() ? { includedQuantity: m.includedQuantity.trim() } : {}),
            minimumChargeCents: minCents,
            maximumChargeCents: maxCents,
            tiers: isTiered ? tierRowsToDtos(m.tiers, pricePerUnits) : null,
          });
        },
        (val, next) => {
          next.createdIds.meterRateCardIdsBySlug[slug] = val.id;
          next.items[rcKey]!.createdId = val.id;
        },
      );
      if (!res.ok) return { execution: exec, failedItem: res.failed };
      mrcId = res.value.id;
    }

    const pubKey = `mrc-pub:${slug}`;
    if (exec.items[pubKey]?.status !== 'done') {
      const res = await runItem(
        pubKey,
        `Publish meter rate card for ${slug}`,
        () => api.publishMeterRateCard(mrcId),
        () => {},
      );
      if (!res.ok) return { execution: exec, failedItem: res.failed };
    }
  }

  // 4. Plan
  let planId: string | undefined =
    draft.plan.mode === 'reuse'
      ? draft.plan.sourcePlanId
      : draft.plan.mode === 'skip'
        ? undefined
        : exec.createdIds.planId;
  const allowedModelsValue = buildAllowedModelsValue(draft);
  const allowedMode = effectivePlanAllowedModelsMode(draft);

  if (draft.plan.mode === 'create' || draft.plan.mode === 'clone') {
    if (exec.items.plan?.status !== 'done' || !planId) {
      const res = await runItem(
        'plan',
        `Create plan ${draft.plan.name || draft.plan.slug}`,
        () => {
          let creditPolicyDefaults: CreatePlanDTO['creditPolicyDefaults'] = null;
          if (draft.plan.includeCreditDefaults) {
            if (!effectivePeg) {
              throw new Error('Credit-to-currency ratio ($ / credit) is required for USD credit defaults.');
            }
            const allotCents = requireUsdCents(
              draft.plan.allotmentUsd.trim() === '' ? '0' : draft.plan.allotmentUsd,
              'Allotment',
            );
            const overageCredits =
              draft.plan.billingMode === BillingModeENUM.POSTPAID
                ? optionalUsdCreditsString(draft.plan.overageCapUsd, 'Overage cap', effectivePeg)
                : null;
            const dwCredits = optionalUsdCreditsString(draft.plan.dailyWarningUsd, 'Daily warning', effectivePeg);
            const dcCredits = optionalUsdCreditsString(draft.plan.dailyCutoffUsd, 'Daily cutoff', effectivePeg);
            const wwCredits = optionalUsdCreditsString(draft.plan.weeklyWarningUsd, 'Weekly warning', effectivePeg);
            const wcCredits = optionalUsdCreditsString(draft.plan.weeklyCutoffUsd, 'Weekly cutoff', effectivePeg);
            creditPolicyDefaults = {
              billingMode: draft.plan.billingMode,
              billingPeriod: draft.plan.billingPeriod,
              allotmentCredits: roundDivBigInt(allotCents * MICROS_PER_CENT, BigInt(effectivePeg)).toString(),
              overageCapCredits: overageCredits,
              rolloverPercent: Number(draft.plan.rolloverPercent) || 0,
              thresholdPercents: parseThresholds(draft.plan.thresholdPercentsRaw),
              ...(dwCredits !== null ? { dailyWarningCredits: dwCredits } : {}),
              ...(dcCredits !== null ? { dailyCutoffCredits: dcCredits } : {}),
              ...(wwCredits !== null ? { weeklyWarningCredits: wwCredits } : {}),
              ...(wcCredits !== null ? { weeklyCutoffCredits: wcCredits } : {}),
            };
          }

          const feeDefaults: PlanFeeDefaultDTO[] = draft.plan.fees
            .filter((f) => f.sku.trim() || f.name.trim())
            .map((f) => {
              const resolvedSku = f.sku.trim() || `fee:${slugify(f.name)}`;
              const resolvedName = f.name.trim() || resolvedSku;
              return {
                kind: f.kind,
                cadence: f.cadence,
                sku: resolvedSku,
                name: resolvedName,
                amountCents: requireUsdCents(
                  f.amountUsd.trim() === '' ? '0' : f.amountUsd,
                  `Fee "${resolvedName}"`,
                ).toString(),
              };
            });

          const meterCapDefaults: PlanMeterCapDefaultDTO[] = draft.caps
            .filter((c) => c.meterSlug.trim() && (c.softCap.trim() || c.hardCap.trim()))
            .map((c) => ({
              meterSlug: c.meterSlug.trim(),
              window: c.window,
              softCap: c.softCap.trim() || null,
              hardCap: c.hardCap.trim() || null,
              ...(c.dimensionKey.trim() ? { dimensionKey: c.dimensionKey.trim() } : {}),
              ...(c.dimensionValue.trim() ? { dimensionValue: c.dimensionValue.trim() } : {}),
              thresholdPercents: parseThresholds(c.thresholdPercentsRaw),
              enforceHardCap: c.enforceHardCap,
            }));

          const entitlements = parseEntitlementDrafts(draft.plan.entitlements);
          if (allowedMode === 'plan_entitlement' && allowedModelsValue) {
            entitlements.allowedModels = allowedModelsValue;
          }

          return api.createPlan({
            slug: draft.plan.slug.trim(),
            name: draft.plan.name.trim(),
            description: draft.plan.description.trim() || null,
            creditPolicyDefaults,
            feeDefaults,
            meterCapDefaults,
            entitlements: entitlements as Record<string, SdkEntitlementValue>,
          });
        },
        (val, next) => {
          next.createdIds.planId = val.id;
          next.items.plan!.createdId = val.id;
        },
      );
      if (!res.ok) return { execution: exec, failedItem: res.failed };
      planId = res.value.id;
    }
  }

  // 5. Optional client assignment
  if (draft.clientAssignment.enabled) {
    let orgId: string | undefined =
      draft.clientAssignment.mode === 'existing'
        ? draft.clientAssignment.existingOrgId
        : exec.createdIds.orgId;

    if (draft.clientAssignment.mode === 'new') {
      if (exec.items.org?.status !== 'done' || !orgId) {
        const res = await runItem(
          'org',
          `Create organization ${draft.clientAssignment.newOrgName}`,
          () =>
            api.createOrg({
              name: draft.clientAssignment.newOrgName.trim(),
            }),
          (val, next) => {
            next.createdIds.orgId = val.id;
            next.items.org!.createdId = val.id;
          },
        );
        if (!res.ok) return { execution: exec, failedItem: res.failed };
        orgId = res.value.id;
      }

      const exportDayRaw = draft.clientAssignment.billingExportDayOfMonth.trim();
      if (exportDayRaw !== '') {
        const exportDay = Number(exportDayRaw);
        if (!Number.isInteger(exportDay) || exportDay < 1 || exportDay > 28) {
          const failed: WizardExecItemRecord = {
            key: 'orgBillingDay',
            label: 'Set billing export day',
            status: 'failed',
            error: 'Billing export day must be an integer between 1 and 28.',
          };
          const next = cloneExec(exec);
          next.items.orgBillingDay = failed;
          emit(next);
          return { execution: exec, failedItem: failed };
        }
        if (
          orgId &&
          api.updateOrg &&
          exportDay >= 2 &&
          exec.items.orgBillingDay?.status !== 'done'
        ) {
          const res = await runItem(
            'orgBillingDay',
            `Set billing export day to ${exportDay}`,
            () => api.updateOrg!(orgId!, { billingExportDayOfMonth: exportDay }),
            () => {},
          );
          if (!res.ok) return { execution: exec, failedItem: res.failed };
        }
      }
    }

    if (orgId && planId && exec.items.assignPlan?.status !== 'done') {
      const overrides = parseEntitlementDrafts(draft.clientAssignment.entitlementOverrides);
      if (allowedMode === 'client_override' && allowedModelsValue) {
        overrides.allowedModels = allowedModelsValue;
      }
      const res = await runItem(
        'assignPlan',
        'Assign plan to organization',
        () =>
          api.assignOrgPlan(orgId!, {
            planId,
            applyDefaults: draft.clientAssignment.applyDefaults,
            ...(Object.keys(overrides).length > 0
              ? { entitlementOverrides: overrides as Record<string, SdkEntitlementValue> }
              : {}),
          }),
        (_v, next) => {
          next.createdIds.planAssigned = true;
        },
      );
      if (!res.ok) return { execution: exec, failedItem: res.failed };
    }

    if (orgId && draft.clientAssignment.grantAmountUsd.trim() && exec.items.grant?.status !== 'done') {
      if (!exec.grantIdempotencyKey) {
        const withKey = cloneExec(exec);
        withKey.grantIdempotencyKey = makeIdempotencyKey();
        emit(withKey);
      }
      if (!effectivePeg) {
        const failed: WizardExecItemRecord = {
          key: 'grant',
          label: 'Issue promotional credit grant',
          status: 'failed',
          error: 'Credit-to-currency ratio ($ / credit) is required to issue a USD credit grant.',
        };
        const next = cloneExec(exec);
        next.items.grant = failed;
        emit(next);
        return { execution: exec, failedItem: failed };
      }
      const idempotencyKey = exec.grantIdempotencyKey!;
      const res = await runItem(
        'grant',
        `Issue $${draft.clientAssignment.grantAmountUsd} promo credit grant`,
        () => {
          const cents = requireUsdCents(draft.clientAssignment.grantAmountUsd, 'Promo credit grant');
          const credits = roundDivBigInt(cents * MICROS_PER_CENT, BigInt(effectivePeg!)).toString();
          return api.createCreditGrant(orgId!, {
            amountCredits: credits,
            reason: draft.clientAssignment.grantReason.trim() || 'Setup wizard onboarding grant',
            actorUserId,
            idempotencyKey,
          });
        },
        (_v, next) => {
          next.createdIds.grantIssued = true;
        },
      );
      if (!res.ok) return { execution: exec, failedItem: res.failed };
    }

    if (orgId && draft.clientAssignment.issueApiKey && exec.items.apiKey?.status !== 'done') {
      const label = draft.clientAssignment.apiKeyLabel.trim() || 'production-app';
      const res = await runItem(
        'apiKey',
        `Issue API key "${label}"`,
        () => api.createOrgApiKey(orgId!, { name: label }),
        (_v, next) => {
          next.createdIds.apiKeyIssued = true;
        },
      );
      if (!res.ok) return { execution: exec, failedItem: res.failed };
      issuedApiKeyPlaintext = res.value.plaintext;
    }
  }

  return { execution: exec, issuedApiKeyPlaintext };
}
