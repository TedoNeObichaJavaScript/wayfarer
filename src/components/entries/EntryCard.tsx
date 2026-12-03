import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';

import { colors, radius, shadow, spacing } from '../../theme';
import { CATEGORIES, Entry } from '../../types/entry';
import { formatDate } from '../../utils/date';
import { IconButton } from '../ui/IconButton';
import { StarRating } from './StarRating';

interface EntryCardProps {
  entry: Entry;
  onPress: (entry: Entry) => void;
  onToggleFavorite: (entry: Entry) => void;
}

function EntryCardComponent({ entry, onPress, onToggleFavorite }: EntryCardProps) {
  const category = CATEGORIES[entry.category];

  return (
    <Pressable
      onPress={() => onPress(entry)}
      accessibilityRole="button"
      accessibilityLabel={`${entry.title}, ${entry.place}, visited ${formatDate(entry.visitedAt)}`}
      accessibilityHint="Opens the memory"
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.media}>
        {entry.photo ? (
          <Image
            source={{ uri: entry.photo }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={200}
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, styles.placeholder]}>
            <Ionicons name={category.icon} size={40} color={colors.primary} />
          </View>
        )}
        <View style={styles.badge}>
          <Ionicons name={category.icon} size={13} color={colors.primary} />
          <Text style={styles.badgeText}>{category.label}</Text>
        </View>
        <IconButton
          name={entry.isFavorite ? 'heart' : 'heart-outline'}
          color={entry.isFavorite ? colors.accent : colors.text}
          accessibilityLabel={entry.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          accessibilityState={{ selected: entry.isFavorite }}
          onPress={() => onToggleFavorite(entry)}
          style={styles.favorite}
        />
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>
          {entry.title}
        </Text>
        <View style={styles.row}>
          <Ionicons name="location-outline" size={15} color={colors.textSecondary} />
          <Text style={styles.place} numberOfLines={1}>
            {entry.place}
          </Text>
        </View>
        <View style={[styles.row, styles.meta]}>
          <Text style={styles.date}>{formatDate(entry.visitedAt)}</Text>
          <StarRating value={entry.rating} size={14} />
        </View>
      </View>
    </Pressable>
  );
}

/** Memoised: list rows only re-render when their own entry changes. */
export const EntryCard = memo(EntryCardComponent);

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    ...shadow,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  media: {
    aspectRatio: 16 / 9,
    backgroundColor: colors.surfaceMuted,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  badge: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  favorite: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
  body: {
    padding: spacing.lg,
    gap: spacing.xs + 2,
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.text,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  place: {
    flex: 1,
    fontSize: 15,
    color: colors.textSecondary,
  },
  meta: {
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  date: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
