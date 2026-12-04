import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { AuthHeader } from '../../components/AuthHeader';
import { Button } from '../../components/ui/Button';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { FormTextField } from '../../components/ui/FormTextField';
import { IconButton } from '../../components/ui/IconButton';
import { KeyboardAwareScrollView } from '../../components/ui/KeyboardAwareScrollView';
import { OfflineNotice } from '../../components/ui/OfflineNotice';
import { useAuth } from '../../context/AuthContext';
import type { AuthScreenProps } from '../../navigation/types';
import { colors, radius, spacing, typography } from '../../theme';
import { getErrorMessage } from '../../utils/errors';
import { ResetPasswordFormValues, resetPasswordSchema } from '../../validation/authSchemas';

export function ForgotPasswordScreen({ navigation, route }: AuthScreenProps<'ForgotPassword'>) {
  const { sendPasswordReset } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    // The login screen passes whatever the user already typed, so they don't type it twice.
    defaultValues: { email: route.params?.email ?? '' },
  });

  const onSubmit = handleSubmit(async ({ email }) => {
    setSubmitError(null);
    try {
      await sendPasswordReset(email);
      setSentTo(email);
    } catch (error) {
      setSubmitError(getErrorMessage(error, 'Could not send the reset email. Please try again.'));
    }
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <IconButton
        name="arrow-back"
        accessibilityLabel="Back to log in"
        onPress={() => navigation.goBack()}
        style={styles.back}
      />
      <KeyboardAwareScrollView contentContainerStyle={styles.content}>
        {sentTo ? (
          <View style={styles.sent} accessibilityLiveRegion="polite">
            <View style={styles.sentIcon}>
              <Ionicons name="mail-open-outline" size={34} color={colors.primary} />
            </View>
            <Text style={styles.sentTitle} accessibilityRole="header">
              Check your inbox
            </Text>
            <Text style={styles.sentBody}>
              If an account exists for {sentTo}, a link to reset your password is on its way. It
              can take a minute, and it may land in spam.
            </Text>
            <Button title="Back to log in" onPress={() => navigation.goBack()} />
            <Button title="Use a different email" variant="ghost" onPress={() => setSentTo(null)} />
          </View>
        ) : (
          <>
            <AuthHeader
              title="Reset password"
              subtitle="Enter the email you signed up with and we'll send you a reset link."
            />

            <OfflineNotice message="You're offline. Connect to the internet to get a reset link." />
            {submitError && <ErrorBanner message={submitError} />}

            <FormTextField
              control={control}
              name="email"
              label="Email"
              icon="mail-outline"
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="send"
              onSubmitEditing={() => onSubmit()}
            />

            <Button
              title="Send reset link"
              icon="paper-plane-outline"
              onPress={() => onSubmit()}
              loading={isSubmitting}
            />
          </>
        )}
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  back: {
    marginLeft: spacing.md,
    marginTop: spacing.sm,
  },
  content: {
    paddingTop: 0,
  },
  sent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  sentIcon: {
    width: 76,
    height: 76,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  sentTitle: {
    ...typography.title,
    textAlign: 'center',
  },
  sentBody: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
});
