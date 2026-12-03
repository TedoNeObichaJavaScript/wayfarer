import { PropsWithChildren, useContext } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { HeaderHeightContext } from '@react-navigation/elements';

import { spacing } from '../../theme';

interface Props extends PropsWithChildren {
  contentContainerStyle?: StyleProp<ViewStyle>;
}

/**
 * Wraps every form. Expo apps are edge-to-edge on Android, so the window no longer resizes
 * when the keyboard opens — `behavior="padding"` is set on both platforms and offset by the
 * navigation header so the focused input always stays above the keyboard.
 */
export function KeyboardAwareScrollView({ children, contentContainerStyle }: Props) {
  const headerHeight = useContext(HeaderHeightContext) ?? 0;

  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={headerHeight}
      style={styles.flex}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[styles.content, contentContainerStyle]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    flexGrow: 1,
    padding: spacing.xl,
    gap: spacing.lg,
  },
});
