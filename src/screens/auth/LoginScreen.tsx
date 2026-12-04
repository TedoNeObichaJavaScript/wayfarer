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
import { LoginFormValues, loginSchema } from '../../validation/authSchemas';

export function LoginScreen({ navigation }: AuthScreenProps<'Login'>) {
  const { login } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const passwordRef = useRef<TextInputInstance>(null);

  const {
    control,
    handleSubmit,
    getValues,
    formState: { isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = handleSubmit(async ({ email, password }) => {
    setSubmitError(null);
    try {
      await login(email, password);
      // No navigation call needed: AuthContext updates and RootNavigator swaps to the app.
    } catch (error) {
      setSubmitError(getErrorMessage(error, 'Could not log you in. Please try again.'));
    }
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAwareScrollView>
        <AuthHeader title="Welcome back" subtitle="Log in to continue your travel journal." />

        <OfflineNotice message="You're offline. Connect to the internet to log in." />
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
          placeholder="Your password"
          secureToggle
          autoCapitalize="none"
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={() => onSubmit()}
        />

        <Button
          title="Forgot password?"
          variant="ghost"
          onPress={() =>
            navigation.navigate('ForgotPassword', { email: getValues('email').trim() })
          }
          disabled={isSubmitting}
          style={styles.forgot}
        />

        <Button
          title="Log in"
          onPress={() => onSubmit()}
          loading={isSubmitting}
          style={styles.submit}
        />

        <View style={styles.footer}>
          <Text style={styles.footerText}>New to Wayfarer?</Text>
          <Button
            title="Create an account"
            variant="ghost"
            onPress={() => navigation.navigate('Register')}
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
  forgot: {
    alignSelf: 'flex-end',
    marginTop: -spacing.sm,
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
