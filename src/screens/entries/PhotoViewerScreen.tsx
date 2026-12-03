import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Image } from 'expo-image';

import { IconButton } from '../../components/ui/IconButton';
import { useEntries } from '../../context/EntriesContext';
import type { AppScreenProps } from '../../navigation/types';
import { colors, spacing } from '../../theme';
import { formatDate } from '../../utils/date';

/** Dynamic screen: full-screen photo of the entry identified by the `entryId` route param. */
export function PhotoViewerScreen({ route, navigation }: AppScreenProps<'PhotoViewer'>) {
  const entry = useEntries().getEntry(route.params.entryId);
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      {entry?.photo ? (
        <Image
          source={{ uri: entry.photo }}
          style={styles.image}
          contentFit="contain"
          accessibilityLabel={`Photo of ${entry.title}`}
        />
      ) : (
        <Text style={styles.missing}>This photo is no longer available.</Text>
      )}

      <IconButton
        name="close"
        color={colors.white}
        size={26}
        accessibilityLabel="Close photo"
        onPress={() => navigation.goBack()}
        style={[styles.close, { top: insets.top + spacing.sm }]}
      />

      {entry && (
        <View style={[styles.caption, { paddingBottom: insets.bottom + spacing.lg }]}>
          <Text style={styles.title}>{entry.title}</Text>
          <Text style={styles.subtitle}>
            {entry.place} · {formatDate(entry.visitedAt)}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.black,
    justifyContent: 'center',
  },
  image: {
    flex: 1,
  },
  missing: {
    color: colors.white,
    textAlign: 'center',
    fontSize: 16,
  },
  close: {
    position: 'absolute',
    right: spacing.lg,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  caption: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    backgroundColor: 'rgba(0,0,0,0.45)',
    gap: 2,
  },
  title: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '700',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
  },
});
