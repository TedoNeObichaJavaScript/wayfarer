import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { LocatedPlace, useCurrentLocation } from '../../hooks/useCurrentLocation';
import { colors, radius, spacing } from '../../theme';
import type { Coordinates } from '../../types/entry';
import { formatCoordinates } from '../../utils/geo';
import { Button } from '../ui/Button';
import { MapPreview } from './MapPreview';

interface LocationFieldProps {
  value: Coordinates | null;
  onLocated: (place: LocatedPlace) => void;
  onClear: () => void;
}

export function LocationField({ value, onLocated, onClear }: LocationFieldProps) {
  const { locate, locating } = useCurrentLocation();

  const handleLocate = async () => {
    const place = await locate();
    if (place) onLocated(place);
  };

  if (!value) {
    return (
      <View style={styles.empty}>
        <View style={styles.emptyText}>
          <Ionicons name="navigate-circle-outline" size={26} color={colors.primary} />
          <Text style={styles.hint}>
            Tag this memory with your GPS position. We will also suggest the place name.
          </Text>
        </View>
        <Button
          title={locating ? 'Locating…' : 'Use my current location'}
          icon="locate"
          variant="secondary"
          loading={locating}
          onPress={handleLocate}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapPreview coordinates={value} height={150} />
      <View style={styles.coordsRow}>
        <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
        <Text style={styles.coords}>{formatCoordinates(value)}</Text>
      </View>
      <View style={styles.actions}>
        <Button
          title="Update"
          icon="refresh"
          variant="secondary"
          style={styles.action}
          loading={locating}
          onPress={handleLocate}
        />
        <Button title="Remove" variant="danger" style={styles.action} onPress={onClear} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm + 2,
  },
  empty: {
    gap: spacing.md,
    padding: spacing.md + 2,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  emptyText: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
  },
  hint: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  coordsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  coords: {
    fontSize: 14,
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  action: {
    flex: 1,
  },
});
