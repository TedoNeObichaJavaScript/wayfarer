import { useMemo } from 'react';
import { StyleSheet, Text } from 'react-native';

import { EntryList } from '../../components/entries/EntryList';
import { useEntries } from '../../context/EntriesContext';
import type { TabScreenProps } from '../../navigation/types';
import { colors, typography } from '../../theme';

export function FavoritesScreen({ navigation }: TabScreenProps<'Favorites'>) {
  const { entries } = useEntries();
  const favorites = useMemo(() => entries.filter((e) => e.isFavorite), [entries]);

  return (
    <EntryList
      entries={favorites}
      header={
        favorites.length > 0 ? (
          <Text style={styles.summary}>
            The places you would go back to. Tap the heart on any memory to add it here.
          </Text>
        ) : undefined
      }
      empty={{
        icon: 'heart-outline',
        title: 'No favorites yet',
        message: 'Tap the heart on a memory to keep your best trips here.',
        actionTitle: 'Go to journal',
        onAction: () => navigation.navigate('Journal'),
      }}
    />
  );
}

const styles = StyleSheet.create({
  summary: {
    ...typography.body,
    color: colors.textSecondary,
  },
});
