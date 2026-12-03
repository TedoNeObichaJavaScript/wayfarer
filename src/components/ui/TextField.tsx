import { ComponentProps, Ref, useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputInstance, TextInputProps, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, radius, spacing, typography } from '../../theme';
import { IconButton } from './IconButton';

export interface TextFieldProps extends TextInputProps {
  label: string;
  error?: string;
  hint?: string;
  icon?: ComponentProps<typeof Ionicons>['name'];
  /** Adds a show/hide toggle; the field starts hidden. */
  secureToggle?: boolean;
  ref?: Ref<TextInputInstance>;
}

export function TextField({
  label,
  error,
  hint,
  icon,
  secureToggle,
  secureTextEntry,
  multiline,
  maxLength,
  value,
  onFocus,
  onBlur,
  ref,
  ...inputProps
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);

  const borderColor = error ? colors.danger : focused ? colors.primary : colors.border;
  const showCounter = multiline && maxLength !== undefined;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputRow, multiline && styles.inputRowMultiline, { borderColor }]}>
        {icon && (
          <Ionicons
            name={icon}
            size={19}
            color={focused ? colors.primary : colors.textMuted}
            style={multiline ? styles.iconMultiline : undefined}
          />
        )}
        <TextInput
          {...inputProps}
          ref={ref}
          value={value}
          multiline={multiline}
          maxLength={maxLength}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.primary}
          secureTextEntry={secureToggle ? hidden : secureTextEntry}
          accessibilityLabel={label}
          accessibilityHint={error}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[styles.input, multiline && styles.inputMultiline]}
        />
        {secureToggle && (
          <IconButton
            name={hidden ? 'eye-outline' : 'eye-off-outline'}
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            color={colors.textMuted}
            size={20}
            onPress={() => setHidden((h) => !h)}
          />
        )}
      </View>
      <View style={styles.footer}>
        {error ? (
          <Text style={styles.error} accessibilityLiveRegion="polite">
            {error}
          </Text>
        ) : hint ? (
          <Text style={styles.hint}>{hint}</Text>
        ) : (
          <View />
        )}
        {showCounter && (
          <Text style={styles.hint}>
            {value?.length ?? 0}/{maxLength}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs + 2,
  },
  label: typography.label,
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 52,
    paddingLeft: spacing.md + 2,
    paddingRight: spacing.xs,
    borderWidth: 1.5,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  inputRowMultiline: {
    alignItems: 'flex-start',
    paddingVertical: spacing.sm,
  },
  iconMultiline: {
    marginTop: spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
    paddingVertical: spacing.md,
    paddingRight: spacing.sm,
  },
  inputMultiline: {
    minHeight: 110,
    textAlignVertical: 'top',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
    minHeight: 16,
  },
  error: {
    flex: 1,
    fontSize: 13,
    color: colors.danger,
    fontWeight: '500',
  },
  hint: typography.caption,
});
