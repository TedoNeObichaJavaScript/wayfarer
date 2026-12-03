import { useMemo } from 'react';
import { StyleSheet, Text } from 'react-native';

import { EntryList } from '../../components/entries/EntryList';
import { useEntries } from '../../context/EntriesContext';
import type { AppScreenProps } from '../../navigation/types';
import { colors, typography } from '../../theme';
import { CATEGORIES } from '../../types/entry';

/** Dynamic screen: its title and content depend on the `category` route param. */
export function CategoryEntriesScreen({ route }: AppScreenProps<'CategoryEntries'>) {
  const { category } = route.params;
  const { entries } = useEntries();
  const inCategory = useMemo(
    () => entries.filter((e) => e.category === category),
    [entries, category],
  );
  const label = CATEGORIES[category].label;

  return (
    <EntryList
      entries={inCategory}
      header={
        <Text style={styles.summary}>
          {inCategory.length === 1 ? '1 memory' : `${inCategory.length} memories`} tagged{' '}
          {label}.
        </Text>
      }
      empty={{
        icon: CATEGORIES[category].icon,
        title: `No ${label.toLowerCase()} memories`,
        message: 'Memories you tag with this category will show up here.',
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
