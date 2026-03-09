export type FeatureFlagKey =
  | 'notifications_widget_enabled'
  | 'dashboard_summary_enabled'
  | 'profile_actions_enabled'

export type FeatureFlagsMap = Record<FeatureFlagKey, boolean>
