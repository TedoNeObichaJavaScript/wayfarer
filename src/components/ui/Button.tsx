import { ComponentProps } from 'react';
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, radius, spacing } from '../../theme';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  title: string;
  variant?: Variant;
  icon?: ComponentProps<typeof Ionicons>['name'];
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}

const VARIANTS: Record<Variant, { background: string; pressed: string; text: string; border?: string }> = {
  primary: { background: colors.primary, pressed: colors.primaryPressed, text: colors.white },
  secondary: {
    background: colors.surface,
    pressed: colors.surfaceMuted,
    text: colors.primary,
    border: colors.border,
  },
  ghost: { background: 'transparent', pressed: colors.surfaceMuted, text: colors.primary },
  danger: { background: colors.dangerSoft, pressed: '#EFCBC5', text: colors.danger },
};

export function Button({
  title,
  variant = 'primary',
  icon,
  loading = false,
  disabled,
  style,
  ...rest
}: ButtonProps) {
  const palette = VARIANTS[variant];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      // An explicit label lets Android rebuild the spoken description whenever `busy` changes;
      // without one it keeps announcing "busy" after loading has finished.
      accessibilityLabel={title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: pressed ? palette.pressed : palette.background,
          borderColor: palette.border ?? 'transparent',
          opacity: isDisabled && !loading ? 0.55 : 1,
        },
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={palette.text} />
      ) : (
        <View style={styles.content}>
          {icon && <Ionicons name={icon} size={19} color={palette.text} />}
          <Text style={[styles.title, { color: palette.text }]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
});
