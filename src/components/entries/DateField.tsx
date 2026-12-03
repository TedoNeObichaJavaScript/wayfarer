import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';

import { colors, radius, spacing } from '../../theme';
import { formatLongDate } from '../../utils/date';

interface DateFieldProps {
  value: Date;
  onChange: (date: Date) => void;
  maximumDate?: Date;
  hasError?: boolean;
}

/**
 * Native date picker. Android shows it as a dialog; iOS shows an inline calendar
 * that expands under the field.
 */
export function DateField({ value, onChange, maximumDate, hasError }: DateFieldProps) {
  const [open, setOpen] = useState(false);

  const handleChange = (event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') setOpen(false);
    if (event.type === 'set' && date) onChange(date);
  };

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Visit date, ${formatLongDate(value)}`}
        accessibilityHint="Opens a date picker"
        onPress={() => setOpen((o) => !o)}
        style={({ pressed }) => [
          styles.field,
          hasError && styles.fieldError,
          pressed && styles.fieldPressed,
        ]}
      >
        <Ionicons name="calendar-outline" size={19} color={colors.primary} />
        <Text style={styles.value}>{formatLongDate(value)}</Text>
        <Ionicons
          name={open && Platform.OS === 'ios' ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={colors.textMuted}
        />
      </Pressable>

      {open && (
        <DateTimePicker
          value={value}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          maximumDate={maximumDate}
          accentColor={colors.primary}
          onChange={handleChange}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 52,
    paddingHorizontal: spacing.md + 2,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  fieldError: {
    borderColor: colors.danger,
  },
  fieldPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  value: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
  },
});
