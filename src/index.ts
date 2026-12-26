// Named import so the bundler tree-shakes to only the version string —
// a default import inlines the entire package.json manifest into dist.
import { version } from '../package.json' with { type: 'json' };
export const tokenSvcUiVersion: string = version;

// Provider
export { TokenSvcProvider } from './provider/TokenSvcProvider';
export type { TokenSvcProviderProps } from './provider/TokenSvcProvider';
export { useTokenSvc } from './provider/tokenSvcContext';
export type { TokenSvcConfig, TokenSvcAuthMode, TokenSvcAppearance } from './provider/config';
export { DIRECT_ROUTES, BFF_ROUTES, resolveTokenSvcRoutes } from './provider/routes';
export type { TokenSvcApiStyle, TokenSvcRoutes } from './provider/routes';
export { STRINGS } from './strings';
export type { Strings, StringsOverride } from './strings';

// Bring Your Own Styles (BYOS) & Projection Engine
export { useWidgetStyling, useOptionalTokenSvc } from './styling/useWidgetStyling';
export type {
  WidgetStylingOptions,
  WidgetStylingResult,
} from './styling/useWidgetStyling';
export type {
  DisplayUnitMode,
  CapBehaviorMode,
  WidgetTheme,
  WidgetSlotName,
  StylableWidgetProps,
} from './styling/types';
export { computeLinearProjection, computeBarGeometry } from './projection/computeProjection';
export type {
  LinearProjectionInput,
  LinearProjectionResult,
  BarGeometryInput,
  BarGeometryResult,
} from './projection/computeProjection';

// Helpers
export { formatMoney } from './money/formatMoney';
export type { FormatMoneyArgs } from './money/formatMoney';
export { formatCredits } from './money/formatCredits';
export type { FormatCreditsArgs } from './money/formatCredits';
export { parseMoneyInput } from './money/parseMoneyInput';
export type { ParsedMoney, ParseMoneyOptions } from './money/parseMoneyInput';
export { periodBoundsUtc } from './period/periodBoundsUtc';
export type { PeriodKind } from './period/periodBoundsUtc';
export { parseTokenSvcError } from './errors/parseTokenSvcError';
export type { TokenSvcError } from './errors/parseTokenSvcError';

// Types (DTO re-exports)
export * from './types';

// Components — shared
export { CostEstimator } from './components/shared/CostEstimator';
export type { CostEstimatorProps } from './components/shared/CostEstimator';
export { ModelCatalogBrowser } from './components/shared/ModelCatalogBrowser';
export type { ModelCatalogBrowserProps } from './components/shared/ModelCatalogBrowser';
export { MoneyInput } from './components/shared/MoneyInput';
export type { MoneyInputProps } from './components/shared/MoneyInput';
export { NotAuthorized } from './components/shared/NotAuthorized';
export type { NotAuthorizedProps } from './components/shared/NotAuthorized';
export { TokenSvcErrorBoundary } from './components/shared/TokenSvcErrorBoundary';
export type { TokenSvcErrorBoundaryProps } from './components/shared/TokenSvcErrorBoundary';

// Components — org
export { OrgUsageHistory } from './components/org/OrgUsageHistory';
export type { OrgUsageHistoryProps } from './components/org/OrgUsageHistory';
export { OrgCreditBalanceCard } from './components/org/OrgCreditBalanceCard';
export type { OrgCreditBalanceCardProps } from './components/org/OrgCreditBalanceCard';
export { OrgEntitlementsCard } from './components/org/OrgEntitlementsCard';
export type { OrgEntitlementsCardProps } from './components/org/OrgEntitlementsCard';
export { OrgMetersUsageCard } from './components/org/OrgMetersUsageCard';
export type { OrgMetersUsageCardProps } from './components/org/OrgMetersUsageCard';

// Components — admin
export { AdminConsole } from './components/admin/AdminConsole';
export type { AdminConsoleProps } from './components/admin/AdminConsole';
export { SetupWizard } from './components/admin/AdminConsole/SetupWizard';
export type { SetupWizardProps } from './components/admin/AdminConsole/SetupWizard';

// Components — embeddable widgets (32 widgets + UtilizationBar)
export * from './components/widgets';

// Components — AI copilot (optional opt-in)
export { TokenAssistantDrawer } from './components/ai/TokenAssistantDrawer';
export type { TokenAssistantDrawerProps } from './components/ai/TokenAssistantDrawer';
export { AiSettingsPanel } from './components/ai/AiSettingsPanel';
export type { AiSettingsPanelProps } from './components/ai/AiSettingsPanel';
export { AiProposalCard } from './components/ai/AiProposalCard';
export type { AiProposalCardProps } from './components/ai/AiProposalCard';

// Hooks (exported on the main entry too — `/hooks` is the slim entry)
export * from './hooks/admin/useTokenSvcOrgs';
export * from './hooks/admin/useTokenSvcOrg';
export * from './hooks/admin/useCreateOrg';
export * from './hooks/admin/useUpdateOrg';
export * from './hooks/admin/useOrgHierarchy';
export * from './hooks/admin/useOrgEncryptionKey';
export * from './hooks/admin/useOrgApiKeys';
export * from './hooks/admin/useCreateOrgApiKey';
export * from './hooks/admin/useRevokeOrgApiKey';
export * from './hooks/admin/useOrgWebhooks';
export * from './hooks/admin/useUpdateOrgWebhooks';
export * from './hooks/admin/useOrgWebhookDeliveries';
export * from './hooks/admin/useCatalogLlms';
export * from './hooks/admin/useCatalogModels';
export * from './hooks/admin/useCreateLlm';
export * from './hooks/admin/useCreateModel';
export * from './hooks/admin/useSetModelPrice';
export * from './hooks/admin/useModelPriceHistory';
export * from './hooks/admin/useBillingExportRuns';
export * from './hooks/admin/useTriggerBillingExport';
export * from './hooks/admin/useDownloadExportCsv';
export * from './hooks/admin/useAdminUsage';
export * from './hooks/admin/useAdminUsageRollups';
export * from './hooks/admin/useAdminUsageBreakdown';
export * from './hooks/admin/useOrgCreditPolicy';
export * from './hooks/admin/useUpdateOrgCreditPolicy';
export * from './hooks/admin/useSetOrgCreditMetering';
export * from './hooks/admin/useOrgCreditGrants';
export * from './hooks/admin/useCreateOrgCreditGrant';
export * from './hooks/admin/useCreditReservations';
export * from './hooks/admin/useCreditPeg';
export * from './hooks/admin/useSetCreditPeg';
export * from './hooks/admin/useCreditRateCards';
export * from './hooks/admin/useCreateCreditRateCard';
export * from './hooks/admin/useUpdateCreditRateCard';
export * from './hooks/admin/useDeleteCreditRateCard';
export * from './hooks/admin/usePublishCreditRateCard';
export * from './hooks/admin/useRetireCreditRateCard';
export * from './hooks/admin/useCreditRateCardMarginReadout';
export * from './hooks/admin/useCreditReconciliation';
export * from './hooks/admin/useMeters';
export * from './hooks/admin/useMeterEventsAndSummary';
export * from './hooks/admin/useFeesAndCaps';
export * from './hooks/admin/useBillingTargets';
export * from './hooks/admin/usePlans';
export * from './hooks/admin/useFeatures';
export * from './hooks/admin/useMeterAnalytics';
export * from './hooks/org/useOrgUsage';
export * from './hooks/org/useOrgCreditEstimate';
export * from './hooks/org/useOrgCreditBalance';
export * from './hooks/org/useOrgEntitlements';
export * from './hooks/org/useOrgMeterUsage';
export * from './hooks/org/useDownloadUsageCsv';
export * from './hooks/catalog/usePublicCatalogLlms';
export * from './hooks/catalog/usePublicCatalogModels';
export * from './hooks/ai/useAi';
export * from './hooks/useInvalidateTokenSvc';
