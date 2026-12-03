import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { EntryList } from '../../components/entries/EntryList';
import { SearchBar } from '../../components/ui/SearchBar';
import { useAuth } from '../../context/AuthContext';
import { useEntries } from '../../context/EntriesContext';
import type { TabScreenProps } from '../../navigation/types';
import { colors, shadow, spacing, typography } from '../../theme';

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

  const query = search.trim().toLowerCase();
  const filtered = useMemo(
    () =>
      query
        ? entries.filter(
            (e) => e.title.toLowerCase().includes(query) || e.place.toLowerCase().includes(query),
          )
        : entries,
    [entries, query],
  );

  const firstName = profile?.displayName.split(' ')[0];
  const addEntry = () => navigation.navigate('EntryForm');

  return (
    <View style={styles.flex}>
      <EntryList
        entries={filtered}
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
                placeholder="Search by title or place"
              />
            )}
          </View>
        }
        empty={
          query
            ? {
                icon: 'search-outline',
                title: 'No matches',
                message: `Nothing in your journal matches "${search.trim()}".`,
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
    gap: spacing.xs,
  },
  greeting: {
    ...typography.title,
  },
  summary: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.md,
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
