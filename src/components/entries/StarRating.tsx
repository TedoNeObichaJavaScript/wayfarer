import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { colors } from '../../theme';

const STARS = [1, 2, 3, 4, 5];

interface StarRatingProps {
  value: number;
  /** When provided the stars become a tappable input; otherwise they are display-only. */
  onChange?: (value: number) => void;
  size?: number;
}

export function StarRating({ value, onChange, size = 16 }: StarRatingProps) {
  if (!onChange) {
    return (
      <View
        style={styles.row}
        accessible
        accessibilityRole="image"
        accessibilityLabel={`Rated ${value} out of 5`}
      >
        {STARS.map((star) => (
          <Ionicons
            key={star}
            name={star <= value ? 'star' : 'star-outline'}
            size={size}
            color={star <= value ? colors.star : colors.border}
          />
        ))}
      </View>
    );
  }

  return (
    <View
      style={[styles.row, styles.inputRow]}
      accessibilityRole="adjustable"
      accessibilityLabel="Rating"
      accessibilityValue={{ min: 0, max: 5, now: value, text: `${value} of 5 stars` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={({ nativeEvent }) => {
        if (nativeEvent.actionName === 'increment') onChange(Math.min(5, value + 1));
        if (nativeEvent.actionName === 'decrement') onChange(Math.max(1, value - 1));
      }}
    >
      {STARS.map((star) => (
        <Pressable
          key={star}
          hitSlop={6}
          onPress={() => {
            Haptics.selectionAsync();
            onChange(star);
          }}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <Ionicons
            name={star <= value ? 'star' : 'star-outline'}
            size={size}
            color={star <= value ? colors.star : colors.textMuted}
          />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 2,
  },
  inputRow: {
    gap: 10,
  },
  pressed: {
    transform: [{ scale: 0.9 }],
  },
});
