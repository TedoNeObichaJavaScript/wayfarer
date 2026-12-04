import { ReactNode, useCallback, useEffect, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { MapPreview } from '../../components/entries/MapPreview';
import { StarRating } from '../../components/entries/StarRating';
import { Button } from '../../components/ui/Button';
import { IconButton } from '../../components/ui/IconButton';
import { EmptyView, ErrorView, LoadingView } from '../../components/ui/StateViews';
import { useEntries } from '../../context/EntriesContext';
import type { AppScreenProps } from '../../navigation/types';
import { colors, radius, shadow, spacing, typography } from '../../theme';
import { CATEGORIES } from '../../types/entry';
import { formatDate, formatLongDate } from '../../utils/date';
import { getErrorMessage } from '../../utils/errors';
import { formatCoordinates, mapsUrl } from '../../utils/geo';
import { buildShareMessage } from '../../utils/share';

type LoadState = { status: 'idle' | 'loading' | 'not-found' } | { status: 'error'; message: string };

/** Details screen: receives `entryId` through route params and renders that memory. */
export function EntryDetailsScreen({ route, navigation }: AppScreenProps<'EntryDetails'>) {
  const { entryId } = route.params;
  const { getEntry, fetchEntry, toggleFavorite, deleteEntry } = useEntries();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const entry = getEntry(entryId);

  // Opened from the list the entry is already cached; otherwise it is fetched from the server.
  const [needsFetch] = useState(() => !entry);
  const [load, setLoad] = useState<LoadState>({ status: needsFetch ? 'loading' : 'idle' });
  const [deleting, setDeleting] = useState(false);

  /** GET one entry; resolves to the screen state to show next (never throws). */
  const fetchFromServer = useCallback(async (): Promise<LoadState> => {
    try {
      const fresh = await fetchEntry(entryId);
      return { status: fresh ? 'idle' : 'not-found' };
    } catch (error) {
      return { status: 'error', message: getErrorMessage(error, 'Could not load this memory.') };
    }
  }, [entryId, fetchEntry]);

  useEffect(() => {
    if (!needsFetch) return;
    let active = true;
    fetchFromServer().then((next) => {
      if (active) setLoad(next);
    });
    return () => {
      active = false;
    };
  }, [needsFetch, fetchFromServer]);

  const retry = async () => {
    setLoad({ status: 'loading' });
    setLoad(await fetchFromServer());
  };

  const handleFavorite = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await toggleFavorite(entryId);
    } catch (error) {
      Alert.alert('Not saved', getErrorMessage(error, 'Could not update favorites.'));
    }
  };

  const confirmDelete = () => {
    Alert.alert('Delete this memory?', 'It will be removed from your journal for good.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          setDeleting(true);
          try {
            await deleteEntry(entryId);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            navigation.goBack();
          } catch (error) {
            setDeleting(false);
            Alert.alert('Not deleted', getErrorMessage(error, 'Could not delete this memory.'));
          }
        },
      },
    ]);
  };

  const openInMaps = async () => {
    if (!entry?.location) return;
    try {
      await Linking.openURL(mapsUrl(entry.location));
    } catch {
      Alert.alert('No maps app', 'Could not open a maps application on this device.');
    }
  };

  const shareEntry = async () => {
    if (!entry) return;
    try {
      // The native share sheet: send the memory to any messenger, mail or notes app.
      await Share.share({ title: entry.title, message: buildShareMessage(entry) });
    } catch {
      Alert.alert('Could not share', 'Sharing is not available on this device right now.');
    }
  };

  const topBar = (
    // box-none: the bar itself lets touches through to the photo; only the buttons catch them.
    <View
      pointerEvents="box-none"
      style={[styles.topBar, { paddingTop: insets.top + spacing.sm }]}
    >
      <IconButton
        name="arrow-back"
        accessibilityLabel="Go back"
        onPress={() => navigation.goBack()}
        style={styles.floatingButton}
      />
      {entry && (
        <IconButton
          name="share-social-outline"
          accessibilityLabel="Share this memory"
          onPress={shareEntry}
          style={styles.floatingButton}
        />
      )}
    </View>
  );

  if (deleting) return <LoadingView message="Deleting memory…" />;

  if (!entry) {
    return (
      <View style={styles.flex}>
        {load.status === 'error' ? (
          <ErrorView message={load.message} onRetry={retry} />
        ) : load.status === 'not-found' ? (
          <EmptyView
            icon="trash-outline"
            title="Memory not found"
            message="It may have been deleted. Pull to refresh your journal to see the latest."
          />
        ) : (
          <LoadingView message="Loading memory…" />
        )}
        {topBar}
      </View>
    );
  }

  const category = CATEGORIES[entry.category];

  return (
    <View style={styles.flex}>
      {isFocused && <StatusBar style={entry.photo ? 'light' : 'dark'} />}
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xxl }}
        showsVerticalScrollIndicator={false}
      >
        {entry.photo ? (
          <Pressable
            onPress={() => navigation.navigate('PhotoViewer', { entryId })}
            accessibilityRole="imagebutton"
            accessibilityLabel="Open photo full screen"
          >
            <Image
              source={{ uri: entry.photo }}
              style={styles.hero}
              contentFit="cover"
              transition={200}
            />
            <View style={[styles.scrim, { height: insets.top + 64 }]} />
          </Pressable>
        ) : (
          <View style={[styles.hero, styles.heroPlaceholder]}>
            <Ionicons name={category.icon} size={64} color={colors.primary} />
          </View>
        )}

        <View style={styles.sheet}>
          <View style={styles.rowBetween}>
            <Pressable
              onPress={() => navigation.navigate('CategoryEntries', { category: entry.category })}
              accessibilityRole="button"
              accessibilityLabel={`Category ${category.label}. Show all ${category.label} memories`}
              style={({ pressed }) => [styles.categoryChip, pressed && styles.categoryPressed]}
            >
              <Ionicons name={category.icon} size={15} color={colors.primary} />
              <Text style={styles.categoryText}>{category.label}</Text>
              <Ionicons name="chevron-forward" size={14} color={colors.primary} />
            </Pressable>
            <IconButton
              name={entry.isFavorite ? 'heart' : 'heart-outline'}
              color={entry.isFavorite ? colors.accent : colors.textSecondary}
              size={26}
              accessibilityLabel={entry.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              accessibilityState={{ selected: entry.isFavorite }}
              onPress={handleFavorite}
            />
          </View>

          <Text style={styles.title} accessibilityRole="header">
            {entry.title}
          </Text>

          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={18} color={colors.textSecondary} />
            <Text style={styles.infoText}>{entry.place}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={18} color={colors.textSecondary} />
            <Text style={styles.infoText}>{formatLongDate(entry.visitedAt)}</Text>
          </View>
          <View style={styles.infoRow}>
            <StarRating value={entry.rating} size={20} />
            <Text style={styles.ratingText}>{entry.rating}/5</Text>
          </View>

          <Section title="Notes">
            <Text style={entry.description ? styles.body : styles.muted}>
              {entry.description || 'No notes for this memory.'}
            </Text>
          </Section>

          <Section title="Location">
            {entry.location ? (
              <View style={styles.locationBlock}>
                <MapPreview coordinates={entry.location} onPress={openInMaps} />
                <Text style={styles.coords}>{formatCoordinates(entry.location)}</Text>
                <Button
                  title="Open in Maps"
                  icon="map-outline"
                  variant="secondary"
                  onPress={openInMaps}
                />
              </View>
            ) : (
              <Text style={styles.muted}>
                No GPS position saved. Edit the memory to add your current location.
              </Text>
            )}
          </Section>

          <View style={styles.actions}>
            <Button
              title="Edit"
              icon="create-outline"
              style={styles.flex}
              onPress={() => navigation.navigate('EntryForm', { entryId })}
            />
            <Button
              title="Delete"
              icon="trash-outline"
              variant="danger"
              style={styles.flex}
              onPress={confirmDelete}
            />
          </View>

          <Text style={styles.meta}>
            Added {formatDate(entry.createdAt)}
            {entry.updatedAt.getTime() - entry.createdAt.getTime() > 60_000
              ? ` · Edited ${formatDate(entry.updatedAt)}`
              : ''}
          </Text>
        </View>
      </ScrollView>
      {topBar}
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  floatingButton: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    ...shadow,
  },
  hero: {
    width: '100%',
    aspectRatio: 4 / 3,
    backgroundColor: colors.surfaceMuted,
  },
  heroPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.18)',
  },
  sheet: {
    marginTop: -radius.lg * 1.5,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    borderTopLeftRadius: radius.lg * 1.5,
    borderTopRightRadius: radius.lg * 1.5,
    backgroundColor: colors.background,
    gap: spacing.sm + 2,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  categoryPressed: {
    opacity: 0.7,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
  title: {
    ...typography.title,
    fontSize: 28,
    lineHeight: 34,
    marginBottom: spacing.xs,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  infoText: {
    flex: 1,
    fontSize: 16,
    color: colors.textSecondary,
  },
  ratingText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  section: {
    marginTop: spacing.lg,
    gap: spacing.sm + 2,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  body: typography.body,
  muted: {
    ...typography.body,
    color: colors.textMuted,
  },
  locationBlock: {
    gap: spacing.sm + 2,
  },
  coords: {
    fontSize: 14,
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xxl,
  },
  meta: {
    ...typography.caption,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});
