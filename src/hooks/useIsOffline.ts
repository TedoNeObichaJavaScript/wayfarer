import { useNetInfo } from '@react-native-community/netinfo';

/**
 * True only when the device is known to be offline. While the state is still unknown (null)
 * we assume we're online, so the notice never flashes on app start.
 */
export function useIsOffline(): boolean {
  const { isConnected, isInternetReachable } = useNetInfo();
  return isConnected === false || isInternetReachable === false;
}
