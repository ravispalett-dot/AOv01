import { useEffect, useState } from 'react';
import {
  type ActiveAndroidAppConfig,
  isDownloadableActiveConfig,
  subscribeActiveAndroidAppConfig,
} from '../services/androidAppService';

export interface UseActiveApkReleaseResult {
  /** The active release config when published, downloads enabled, and URL is valid; otherwise null. */
  activeRelease: ActiveAndroidAppConfig | null;
  /** Raw active config document from Firestore (even if downloads are currently disabled). */
  rawConfig: ActiveAndroidAppConfig | null;
  /** True while the initial Firestore snapshot is resolving. */
  loading: boolean;
}

/**
 * Real-time hook subscribing to Firestore /appConfig/android (shared singleton listener).
 * Returns activeRelease ONLY when a release is published AND downloads are enabled.
 */
export function useActiveApkRelease(): UseActiveApkReleaseResult {
  const [state, setState] = useState<{
    config: ActiveAndroidAppConfig | null;
    loading: boolean;
  }>({
    config: null,
    loading: true,
  });

  useEffect(() => {
    return subscribeActiveAndroidAppConfig(setState);
  }, []);

  const activeRelease = isDownloadableActiveConfig(state.config) ? state.config : null;

  return {
    activeRelease,
    rawConfig: state.config,
    loading: state.loading,
  };
}
