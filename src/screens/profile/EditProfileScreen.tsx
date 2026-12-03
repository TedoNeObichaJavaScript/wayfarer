import { useState } from 'react';
import { Alert } from 'react-native';
import { usePreventRemove } from '@react-navigation/native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '../../components/ui/Button';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { FormTextField } from '../../components/ui/FormTextField';
import { KeyboardAwareScrollView } from '../../components/ui/KeyboardAwareScrollView';
import { useAuth } from '../../context/AuthContext';
import type { ProfileScreenProps } from '../../navigation/types';
import { getErrorMessage } from '../../utils/errors';
import { ProfileFormValues, profileSchema } from '../../validation/profileSchema';

export function EditProfileScreen({ navigation }: ProfileScreenProps<'EditProfile'>) {
  const { profile, updateProfile } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { isDirty, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { displayName: profile?.displayName ?? '', bio: profile?.bio ?? '' },
    mode: 'onTouched',
  });

  usePreventRemove(isDirty && !isSubmitting, ({ data }) => {
    Alert.alert('Discard changes?', 'Your profile changes have not been saved.', [
      { text: 'Keep editing', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: () => navigation.dispatch(data.action) },
    ]);
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    try {
      await updateProfile(values);
      navigation.goBack();
    } catch (error) {
      setSubmitError(getErrorMessage(error, 'Could not save your profile.'));
    }
  });

  return (
    <KeyboardAwareScrollView>
      {submitError && <ErrorBanner message={submitError} />}
      <FormTextField
        control={control}
        name="displayName"
        label="Name"
        icon="person-outline"
        autoCapitalize="words"
        autoComplete="name"
        maxLength={30}
      />
      <FormTextField
        control={control}
        name="bio"
        label="Bio"
        icon="chatbubble-ellipses-outline"
        placeholder="Where do you dream of going next?"
        multiline
        maxLength={160}
      />
      <Button
        title="Save profile"
        icon="checkmark"
        loading={isSubmitting}
        onPress={() => onSubmit()}
      />
    </KeyboardAwareScrollView>
  );
}
