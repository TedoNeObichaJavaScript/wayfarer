import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { colors, spacing, typography } from '../theme';

/** Shown instead of crashing when the Firebase config still holds placeholder values. */
export function ConfigMissingScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.icon}>
        <Ionicons name="construct-outline" size={36} color={colors.accent} />
      </View>
      <Text style={styles.title}>Firebase is not configured</Text>
      <Text style={styles.body}>
        Add your Firebase web config to src/config/firebaseConfig.ts and restart the app. The
        README explains how to create the project in a few minutes.
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xxxl,
    backgroundColor: colors.background,
  },
  icon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
  title: {
    ...typography.title,
    textAlign: 'center',
  },
  body: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
