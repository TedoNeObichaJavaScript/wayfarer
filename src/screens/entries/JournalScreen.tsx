import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { CategoryShortcuts } from '../../components/entries/CategoryShortcuts';
import { EntryList } from '../../components/entries/EntryList';
import { SearchBar } from '../../components/ui/SearchBar';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { useAuth } from '../../context/AuthContext';
import { useEntries } from '../../context/EntriesContext';
import type { TabScreenProps } from '../../navigation/types';
import { colors, shadow, spacing, typography } from '../../theme';
import {
  countByCategory,
  searchEntries,
  SORT_OPTIONS,
  SortMode,
  sortEntries,
} from '../../utils/entries';

const FAB_SIZE = 60;

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

/** List screen (master): every memory of the user, searchable, with pull-to-refresh. */
export function JournalScreen({ navigation }: TabScreenProps<'Journal'>) {
  const { profile } = useAuth();
  const { entries } = useEntries();
  const [search, setSearch] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('newest');

  const query = search.trim();
  const visible = useMemo(
    () => sortEntries(searchEntries(entries, query), sortMode),
    [entries, query, sortMode],
  );
  const categoryCounts = useMemo(() => countByCategory(entries), [entries]);

  const firstName = profile?.displayName.split(' ')[0];
  const addEntry = () => navigation.navigate('EntryForm');

  return (
    <View style={styles.flex}>
      <EntryList
        entries={visible}
        bottomInset={FAB_SIZE + spacing.lg}
        header={
          <View style={styles.header}>
            <Text style={styles.greeting}>
              {greeting()}
              {firstName ? `, ${firstName}` : ''}
            </Text>
            <Text style={styles.summary}>
              {entries.length === 1 ? '1 memory' : `${entries.length} memories`} in your journal
            </Text>
            {entries.length > 0 && (
              <SearchBar
                value={search}
                onChangeText={setSearch}
                placeholder="Search places, notes, categories"
              />
            )}
            {categoryCounts.length > 1 && (
              <CategoryShortcuts
                counts={categoryCounts}
                bleed={spacing.lg}
                onSelect={(category) => navigation.navigate('CategoryEntries', { category })}
              />
            )}
            {entries.length > 1 && (
              <SegmentedControl
                options={SORT_OPTIONS}
                value={sortMode}
                onChange={setSortMode}
                accessibilityLabel="Sort memories"
              />
            )}
          </View>
        }
        empty={
          query
            ? {
                icon: 'search-outline',
                title: 'No matches',
                message: `Nothing in your journal matches "${query}".`,
              }
            : {
                icon: 'airplane-outline',
                title: 'Your journal is empty',
                message: 'Save the first place you visited — with a photo and its location.',
                actionTitle: 'Add a memory',
                onAction: addEntry,
              }
        }
      />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add a new memory"
        onPress={addEntry}
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
      >
        <Ionicons name="add" size={30} color={colors.white} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  header: {
    gap: spacing.sm,
  },
  greeting: {
    ...typography.title,
  },
  summary: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: -spacing.xs,
    marginBottom: spacing.sm,
  },
  fab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: spacing.xl,
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
    elevation: 6,
  },
  fabPressed: {
    backgroundColor: '#C2552F',
    transform: [{ scale: 0.95 }],
  },
});
