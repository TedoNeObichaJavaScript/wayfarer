import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, radius, spacing } from '../../theme';
import { CATEGORIES, Category } from '../../types/entry';

interface CategoryShortcutsProps {
  counts: { category: Category; count: number }[];
  onSelect: (category: Category) => void;
  /** Horizontal padding of the parent list, so the row can scroll edge to edge. */
  bleed: number;
}

/** Horizontal row of category chips with counts; each one opens that category's screen. */
export function CategoryShortcuts({ counts, onSelect, bleed }: CategoryShortcutsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={[styles.scroll, { marginHorizontal: -bleed }]}
      contentContainerStyle={[styles.row, { paddingHorizontal: bleed }]}
    >
      {counts.map(({ category, count }) => {
        const { label, icon } = CATEGORIES[category];
        return (
          <Pressable
            key={category}
            accessibilityRole="button"
            accessibilityLabel={`${label}, ${count === 1 ? '1 memory' : `${count} memories`}`}
            accessibilityHint="Opens every memory in this category"
            onPress={() => onSelect(category)}
            style={({ pressed }) => [styles.chip, pressed && styles.chipPressed]}
          >
            <Ionicons name={icon} size={16} color={colors.primary} />
            <Text style={styles.label}>{label}</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{count}</Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // ScrollView grows by default; inside a column that would stretch the chips vertically.
  scroll: {
    flexGrow: 0,
  },
  row: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingVertical: spacing.xs + 2,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs + 2,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  badge: {
    minWidth: 24,
    height: 24,
    paddingHorizontal: spacing.xs + 2,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
});
