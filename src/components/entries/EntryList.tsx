import { ReactElement, useCallback, useRef } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';

import { useEntries } from '../../context/EntriesContext';
import { colors, spacing } from '../../theme';
import type { Entry } from '../../types/entry';
import { getErrorMessage } from '../../utils/errors';
import { ErrorBanner } from '../ui/ErrorBanner';
import { OfflineNotice } from '../ui/OfflineNotice';
import { EmptyView, ErrorView, LoadingView } from '../ui/StateViews';
import { EntryCard } from './EntryCard';

type EmptyState = Parameters<typeof EmptyView>[0];

interface EntryListProps {
  entries: Entry[];
  empty: EmptyState;
  header?: ReactElement;
  /** Extra bottom space, e.g. so the last card isn't hidden behind a floating button. */
  bottomInset?: number;
}

/**
 * Master list shared by Journal, Favorites and the category screen. Handles every state:
 * first load, load error, empty data, pull-to-refresh and refresh errors.
 */
export function EntryList({ entries, empty, header, bottomInset = 0 }: EntryListProps) {
  const navigation = useNavigation();
  const { status, error, refreshing, refresh, reload, toggleFavorite } = useEntries();
  const listRef = useRef<FlatList<Entry>>(null);
  const scroll = useRef({ offset: 0, viewport: 0 });

  // Android keeps the old scroll position when the content gets shorter (a memory deleted or
  // un-favorited while scrolled down), leaving the list scrolled past its end with the header
  // hidden. Pull it back so the last card sits at the bottom again.
  const clampScroll = useCallback((_width: number, contentHeight: number) => {
    const maxOffset = Math.max(0, contentHeight - scroll.current.viewport);
    if (scroll.current.offset > maxOffset) {
      listRef.current?.scrollToOffset({ offset: maxOffset, animated: false });
    }
  }, []);

  const openEntry = useCallback(
    // Master → detail: only the id travels as a route param; details reads the rest from context.
    (entry: Entry) => navigation.navigate('EntryDetails', { entryId: entry.id }),
    [navigation],
  );

  const handleToggleFavorite = useCallback(
    async (entry: Entry) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      try {
        await toggleFavorite(entry.id);
      } catch (e) {
        Alert.alert('Not saved', getErrorMessage(e, 'Could not update favorites.'));
      }
    },
    [toggleFavorite],
  );

  if (status === 'loading') return <LoadingView message="Loading your journal…" />;
  if (status === 'error') {
    return <ErrorView message={error ?? 'Could not load your journal.'} onRetry={reload} />;
  }

  return (
    <FlatList
      ref={listRef}
      data={entries}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <EntryCard entry={item} onPress={openEntry} onToggleFavorite={handleToggleFavorite} />
      )}
      ListHeaderComponent={
        <View style={styles.header}>
          {header}
          <OfflineNotice message="You're offline. Showing the memories loaded earlier." />
          {error && <ErrorBanner message={error} />}
        </View>
      }
      ListEmptyComponent={<EmptyView {...empty} />}
      ItemSeparatorComponent={Separator}
      contentContainerStyle={[styles.content, { paddingBottom: spacing.xxl + bottomInset }]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={refresh}
          colors={[colors.primary]}
          tintColor={colors.primary}
          progressBackgroundColor={colors.surface}
        />
      }
      onLayout={(e) => (scroll.current.viewport = e.nativeEvent.layout.height)}
      onScroll={(e) => (scroll.current.offset = e.nativeEvent.contentOffset.y)}
      scrollEventThrottle={32}
      onContentSizeChange={clampScroll}
      showsVerticalScrollIndicator={false}
      initialNumToRender={4}
      windowSize={7}
    />
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
  },
  header: {
    gap: spacing.md,
    paddingBottom: spacing.lg,
  },
  separator: {
    height: spacing.lg,
  },
});
