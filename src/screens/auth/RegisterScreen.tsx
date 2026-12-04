import { useRef, useState } from 'react';
import { StyleSheet, Text, TextInputInstance, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { AuthHeader } from '../../components/AuthHeader';
import { Button } from '../../components/ui/Button';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { FormTextField } from '../../components/ui/FormTextField';
import { KeyboardAwareScrollView } from '../../components/ui/KeyboardAwareScrollView';
import { OfflineNotice } from '../../components/ui/OfflineNotice';
import { useAuth } from '../../context/AuthContext';
import type { AuthScreenProps } from '../../navigation/types';
import { colors, spacing } from '../../theme';
import { getErrorMessage } from '../../utils/errors';
import {
  PASSWORD_MIN_LENGTH,
  RegisterFormValues,
  registerSchema,
} from '../../validation/authSchemas';

export function RegisterScreen({ navigation }: AuthScreenProps<'Register'>) {
  const { register } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);
  const confirmRef = useRef<TextInputInstance>(null);

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { displayName: '', email: '', password: '', confirmPassword: '' },
    // After the first submit, re-validate as the user types so errors clear immediately.
    reValidateMode: 'onChange',
  });

  const onSubmit = handleSubmit(async ({ displayName, email, password }) => {
    setSubmitError(null);
    try {
      await register({ displayName, email, password });
    } catch (error) {
      setSubmitError(getErrorMessage(error, 'Could not create your account. Please try again.'));
    }
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAwareScrollView>
        <AuthHeader title="Start your journal" subtitle="Create an account to save your travels." />

        <OfflineNotice message="You're offline. Connect to the internet to create an account." />
        {submitError && <ErrorBanner message={submitError} />}

        <FormTextField
          control={control}
          name="displayName"
          label="Name"
          icon="person-outline"
          placeholder="e.g. Maria Petrova"
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => emailRef.current?.focus()}
        />
        <FormTextField
          control={control}
          name="email"
          ref={emailRef}
          label="Email"
          icon="mail-outline"
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordRef.current?.focus()}
        />
        <FormTextField
          control={control}
          name="password"
          ref={passwordRef}
          label="Password"
          icon="lock-closed-outline"
          placeholder="Create a password"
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
          label="Confirm password"
          icon="shield-checkmark-outline"
          placeholder="Repeat your password"
          secureToggle
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="go"
          onSubmitEditing={() => onSubmit()}
        />

        <Button
          title="Create account"
          onPress={() => onSubmit()}
          loading={isSubmitting}
          style={styles.submit}
        />

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <Button
            title="Log in"
            variant="ghost"
            onPress={() => navigation.goBack()}
            disabled={isSubmitting}
          />
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  submit: {
    marginTop: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 'auto',
    paddingTop: spacing.xl,
  },
  footerText: {
    color: colors.textSecondary,
    fontSize: 15,
  },
});
