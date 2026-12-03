import { ComponentProps } from 'react';
import { Pressable, PressableProps, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors } from '../../theme';

interface IconButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  name: ComponentProps<typeof Ionicons>['name'];
  /** Required: icon-only buttons need a spoken label for screen readers. */
  accessibilityLabel: string;
  color?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

export function IconButton({
  name,
  color = colors.text,
  size = 22,
  style,
  ...rest
}: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={8}
      style={({ pressed }) => [styles.base, pressed && styles.pressed, style]}
      {...rest}
    >
      <Ionicons name={name} size={size} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    backgroundColor: 'rgba(0,0,0,0.06)',
  },
});
