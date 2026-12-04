import { useCallback, useState } from 'react';
import { Alert, Linking } from 'react-native';
import * as Location from 'expo-location';

import type { Coordinates } from '../types/entry';
import { withTimeout } from '../utils/errors';

/** How long to wait for a fresh fix before settling for a recent last-known position. */
const FIX_TIMEOUT_MS = 10_000;
/** A last-known position older than this may be from another town. */
const LAST_KNOWN_MAX_AGE_MS = 10 * 60_000;

/**
 * A fresh fix can take long indoors (or never arrive on some devices), so it is capped and
 * the device's last known position from the past few minutes is used instead.
 */
async function getPosition(): Promise<Location.LocationObject> {
  try {
    return await withTimeout(
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
      FIX_TIMEOUT_MS,
    );
  } catch (error) {
    const lastKnown = await Location.getLastKnownPositionAsync({
      maxAge: LAST_KNOWN_MAX_AGE_MS,
      requiredAccuracy: 1000,
    });
    if (lastKnown) return lastKnown;
    throw error;
  }
}

export interface LocatedPlace {
  coords: Coordinates;
  /** Human-readable "City, Country" from reverse geocoding, when available. */
  placeName: string | null;
}

function describe(address: Location.LocationGeocodedAddress | undefined): string | null {
  if (!address) return null;
  const locality = address.city ?? address.subregion ?? address.district ?? address.region;
  const parts = [locality, address.country].filter(Boolean);
  return parts.length ? parts.join(', ') : null;
}

/**
 * Native feature: reads the device GPS position and turns it into a place name, so a memory
 * can be tagged with where the user is standing.
 */
export function useCurrentLocation() {
  const [locating, setLocating] = useState(false);

  const locate = useCallback(async (): Promise<LocatedPlace | null> => {
    setLocating(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Allow location access',
          'Wayfarer uses your location to tag where a memory happened. You can enable it in Settings.',
          [
            { text: 'Not now', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Linking.openSettings() },
          ],
        );
        return null;
      }

      const position = await getPosition();
      const coords = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };

      let placeName: string | null = null;
      try {
        placeName = describe((await Location.reverseGeocodeAsync(coords))[0]);
      } catch {
        // Geocoding is best-effort: the coordinates are still useful without a name.
      }
      return { coords, placeName };
    } catch {
      Alert.alert(
        'Location unavailable',
        'We could not get your position. Make sure location services are turned on and try again.',
      );
      return null;
    } finally {
      setLocating(false);
    }
  }, []);

  return { locate, locating };
}
