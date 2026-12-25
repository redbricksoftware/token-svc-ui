// Shared
export { UtilizationBar } from './shared/UtilizationBar';
export type { UtilizationBarProps } from './shared/UtilizationBar';

// Individual User (8)
export { QuotaPill } from './user/QuotaPill';
export type { QuotaPillProps } from './user/QuotaPill';
export { ResourceQuotaBar } from './user/ResourceQuotaBar';
export type { ResourceQuotaBarProps } from './user/ResourceQuotaBar';
export { UserAllocationCard } from './user/UserAllocationCard';
export type { UserAllocationCardProps, UserAllocationItem } from './user/UserAllocationCard';
export { PreFlightCostEstimate } from './user/PreFlightCostEstimate';
export type { PreFlightCostEstimateProps } from './user/PreFlightCostEstimate';
export { QuotaStatusBanner } from './user/QuotaStatusBanner';
export type { QuotaStatusBannerProps } from './user/QuotaStatusBanner';
export { UserActivityLedger } from './user/UserActivityLedger';
export type { UserActivityLedgerProps, UserActivityItem } from './user/UserActivityLedger';
export { EntitlementGuard } from './user/EntitlementGuard';
export type { EntitlementGuardProps } from './user/EntitlementGuard';
export { LiveReservationBadge } from './user/LiveReservationBadge';
export type { LiveReservationBadgeProps } from './user/LiveReservationBadge';

// Purchasing & Capacity Ordering (7)
export { CreditTopUpPicker } from './purchase/CreditTopUpPicker';
export type { CreditTopUpPickerProps, CreditPackOption } from './purchase/CreditTopUpPicker';
export { ResourceCapacityOrderer } from './purchase/ResourceCapacityOrderer';
export type {
  ResourceCapacityOrdererProps,
  CapacityOrderItemConfig,
} from './purchase/ResourceCapacityOrderer';
export { PlanUpgradeSwitcher } from './purchase/PlanUpgradeSwitcher';
export type { PlanUpgradeSwitcherProps, PlanSwitchOption } from './purchase/PlanUpgradeSwitcher';
export { AutoTopUpSettingsCard } from './purchase/AutoTopUpSettingsCard';
export type { AutoTopUpSettingsCardProps, AutoTopUpRule } from './purchase/AutoTopUpSettingsCard';
export { CapacityRequestForm } from './purchase/CapacityRequestForm';
export type {
  CapacityRequestFormProps,
  CapacityRequestPayload,
} from './purchase/CapacityRequestForm';
export { PricingCalculatorWidget } from './purchase/PricingCalculatorWidget';
export type {
  PricingCalculatorWidgetProps,
  CalculatorPlanTier,
  CalculatorSliderConfig,
} from './purchase/PricingCalculatorWidget';
export { CreditGrantLedger } from './purchase/CreditGrantLedger';
export type { CreditGrantLedgerProps, CreditBucketItem } from './purchase/CreditGrantLedger';

// Manager / Team Lead (6)
export { TeamUsageRollupCard } from './manager/TeamUsageRollupCard';
export type {
  TeamUsageRollupCardProps,
  TeamRollupSummary,
  TeamRollupMeterItem,
} from './manager/TeamUsageRollupCard';
export { TeamMemberUsageTable } from './manager/TeamMemberUsageTable';
export type {
  TeamMemberUsageTableProps,
  TeamMemberUsageRow,
} from './manager/TeamMemberUsageTable';
export { UserCapManagerPanel } from './manager/UserCapManagerPanel';
export type { UserCapManagerPanelProps, EditableUserCapRow } from './manager/UserCapManagerPanel';
export { TopConsumersLeaderboard } from './manager/TopConsumersLeaderboard';
export type {
  TopConsumersLeaderboardProps,
  LeaderboardItem,
} from './manager/TopConsumersLeaderboard';
export { CapacityApprovalQueue } from './manager/CapacityApprovalQueue';
export type {
  CapacityApprovalQueueProps,
  CapacityApprovalRequest,
} from './manager/CapacityApprovalQueue';
export { OrgPoolAllocator } from './manager/OrgPoolAllocator';
export type { OrgPoolAllocatorProps, PoolTargetAllocation } from './manager/OrgPoolAllocator';

// Org Owner / Tenant Admin (10)
export { OrgOverviewDashboard } from './org/OrgOverviewDashboard';
export type { OrgOverviewDashboardProps } from './org/OrgOverviewDashboard';
export { OrgDimensionBreakdown } from './org/OrgDimensionBreakdown';
export type {
  OrgDimensionBreakdownProps,
  DimensionHierarchyGroup,
  DimensionHierarchyChild,
} from './org/OrgDimensionBreakdown';
export { OrgUsageTrendsChart } from './org/OrgUsageTrendsChart';
export type { OrgUsageTrendsChartProps, UsageTrendPoint } from './org/OrgUsageTrendsChart';
export { OrgChargesBreakdownCard } from './org/OrgChargesBreakdownCard';
export type { OrgChargesBreakdownCardProps } from './org/OrgChargesBreakdownCard';
export { OrgSpendControlsCard } from './org/OrgSpendControlsCard';
export type { OrgSpendControlsCardProps } from './org/OrgSpendControlsCard';
export { OrgUsageExplorer } from './org/OrgUsageExplorer';
export type { OrgUsageExplorerProps } from './org/OrgUsageExplorer';
export { BillingHistoryCard } from './org/BillingHistoryCard';
export type { BillingHistoryCardProps, BillingHistoryRow } from './org/BillingHistoryCard';
export { AlertActivityFeed } from './org/AlertActivityFeed';
export type { AlertActivityFeedProps, AlertActivityItem } from './org/AlertActivityFeed';
export { OrgWebhookAlertsCard } from './org/OrgWebhookAlertsCard';
export type { OrgWebhookAlertsCardProps } from './org/OrgWebhookAlertsCard';
export { ModelMixBreakdownCard } from './org/ModelMixBreakdownCard';
export type { ModelMixBreakdownCardProps, ModelMixRow } from './org/ModelMixBreakdownCard';

// Platform Super-Admin (1)
export { CrossOrgConsumptionMatrix } from './platform/CrossOrgConsumptionMatrix';
export type {
  CrossOrgConsumptionMatrixProps,
  CrossOrgMatrixRow,
} from './platform/CrossOrgConsumptionMatrix';
