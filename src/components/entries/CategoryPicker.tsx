import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { colors, radius, spacing } from '../../theme';
import { CATEGORIES, CATEGORY_KEYS, Category } from '../../types/entry';

interface CategoryPickerProps {
  value: Category | undefined;
  onChange: (value: Category) => void;
}

/** Custom single-choice picker rendered as a wrap of chips. */
export function CategoryPicker({ value, onChange }: CategoryPickerProps) {
  return (
    <View style={styles.wrap} accessibilityRole="radiogroup">
      {CATEGORY_KEYS.map((key) => {
        const selected = key === value;
        const { label, icon } = CATEGORIES[key];
        return (
          <Pressable
            key={key}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={label}
            onPress={() => {
              Haptics.selectionAsync();
              onChange(key);
            }}
            style={({ pressed }) => [
              styles.chip,
              selected && styles.chipSelected,
              pressed && !selected && styles.chipPressed,
            ]}
          >
            <Ionicons name={icon} size={16} color={selected ? colors.white : colors.primary} />
            <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingVertical: spacing.sm + 1,
    paddingHorizontal: spacing.md + 2,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  labelSelected: {
    color: colors.white,
  },
});
