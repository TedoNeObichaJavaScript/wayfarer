import { useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TextInputInstance } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as Haptics from 'expo-haptics';

import { Button } from '../../components/ui/Button';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { FormTextField } from '../../components/ui/FormTextField';
import { KeyboardAwareScrollView } from '../../components/ui/KeyboardAwareScrollView';
import { useAuth } from '../../context/AuthContext';
import type { ProfileScreenProps } from '../../navigation/types';
import { colors, typography } from '../../theme';
import { getErrorMessage, isWrongPasswordError } from '../../utils/errors';
import {
  ChangePasswordFormValues,
  changePasswordSchema,
  PASSWORD_MIN_LENGTH,
} from '../../validation/authSchemas';

export function ChangePasswordScreen({ navigation }: ProfileScreenProps<'ChangePassword'>) {
  const { changePassword } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const newRef = useRef<TextInputInstance>(null);
  const confirmRef = useRef<TextInputInstance>(null);

  const {
    control,
    handleSubmit,
    setError,
    formState: { isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
    reValidateMode: 'onChange',
  });

  const onSubmit = handleSubmit(async ({ currentPassword, newPassword }) => {
    setSubmitError(null);
    try {
      await changePassword(currentPassword, newPassword);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Password updated', 'Use your new password the next time you log in.');
      navigation.goBack();
    } catch (error) {
      if (isWrongPasswordError(error)) {
        // A server-side check shown right where the user has to fix it.
        setError('currentPassword', { message: 'Your current password is incorrect' }, {
          shouldFocus: true,
        });
      } else {
        setSubmitError(getErrorMessage(error, 'Could not change your password.'));
      }
    }
  });

  return (
    <KeyboardAwareScrollView>
      <Text style={styles.intro}>
        Confirm your current password, then choose a new one. You stay logged in on this phone.
      </Text>

      {submitError && <ErrorBanner message={submitError} />}

      <FormTextField
        control={control}
        name="currentPassword"
        label="Current password"
        icon="lock-closed-outline"
        secureToggle
        autoCapitalize="none"
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => newRef.current?.focus()}
      />
      <FormTextField
        control={control}
        name="newPassword"
        ref={newRef}
        label="New password"
        icon="key-outline"
        hint={`At least ${PASSWORD_MIN_LENGTH} characters, with a letter and a number.`}
        secureToggle
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => confirmRef.current?.focus()}
      />
      <FormTextField
        control={control}
        name="confirmPassword"
        ref={confirmRef}
        label="Confirm new password"
        icon="shield-checkmark-outline"
        secureToggle
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={() => onSubmit()}
      />

      <Button
        title="Update password"
        icon="checkmark"
        loading={isSubmitting}
        onPress={() => onSubmit()}
      />
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  intro: {
    ...typography.body,
    color: colors.textSecondary,
  },
});
