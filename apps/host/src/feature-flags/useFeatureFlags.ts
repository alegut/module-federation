import { flags } from './flags'
import type { FeatureFlagKey, FeatureFlagsMap } from './types'

export const useFeatureFlags = () => {
  const isEnabled = (key: FeatureFlagKey): boolean => flags[key]

  const getAllFlags = (): FeatureFlagsMap => ({ ...flags })

  return { isEnabled, getAllFlags }
}
