import { ReactNode, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TextInputInstance, View } from 'react-native';
import { usePreventRemove } from '@react-navigation/native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as Haptics from 'expo-haptics';

import { CategoryPicker } from '../../components/entries/CategoryPicker';
import { DateField } from '../../components/entries/DateField';
import { LocationField } from '../../components/entries/LocationField';
import { PhotoPicker } from '../../components/entries/PhotoPicker';
import { StarRating } from '../../components/entries/StarRating';
import { SwitchRow } from '../../components/entries/SwitchRow';
import { Button } from '../../components/ui/Button';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { FormTextField } from '../../components/ui/FormTextField';
import { KeyboardAwareScrollView } from '../../components/ui/KeyboardAwareScrollView';
import { OfflineNotice } from '../../components/ui/OfflineNotice';
import { EmptyView } from '../../components/ui/StateViews';
import { useEntries } from '../../context/EntriesContext';
import type { LocatedPlace } from '../../hooks/useCurrentLocation';
import type { AppScreenProps } from '../../navigation/types';
import { colors, spacing, typography } from '../../theme';
import type { Entry } from '../../types/entry';
import { getErrorMessage } from '../../utils/errors';
import { EntryFormOutput, EntryFormValues, entrySchema } from '../../validation/entrySchema';

const RATING_LABELS = ['Tap a star to rate', 'Not for me', 'It was okay', 'Good', 'Great', 'Unforgettable'];

/** Form fields in on-screen order, with the names used in the "please check" summary. */
const FIELD_LABELS: [keyof EntryFormValues, string][] = [
  ['photo', 'photo'],
  ['title', 'title'],
  ['place', 'place'],
  ['location', 'GPS location'],
  ['category', 'category'],
  ['visitedAt', 'date'],
  ['rating', 'rating'],
  ['description', 'notes'],
];

/** "title", "title and rating", "title, category and rating" */
function joinWithAnd(items: string[]): string {
  if (items.length < 2) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

function toFormValues(entry?: Entry): EntryFormValues {
  if (!entry) {
    return {
      title: '',
      place: '',
      description: '',
      category: undefined,
      rating: 0,
      visitedAt: new Date(),
      isFavorite: false,
      photo: null,
      location: null,
    };
  }
  const { title, place, description, category, rating, visitedAt, isFavorite, photo, location } =
    entry;
  return { title, place, description, category, rating, visitedAt, isFavorite, photo, location };
}

/**
 * Create & edit form (dynamic screen): with an `entryId` route param it loads that entry and
 * sends an update; without it, it creates a new entry.
 */
export function EntryFormScreen({ route, navigation }: AppScreenProps<'EntryForm'>) {
  const entryId = route.params?.entryId;
  const { getEntry, createEntry, updateEntry } = useEntries();
  const editing = entryId ? getEntry(entryId) : undefined;
  const [submitError, setSubmitError] = useState<string | null>(null);
  const placeRef = useRef<TextInputInstance>(null);

  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    formState: { isDirty, isSubmitting, isSubmitted, errors },
  } = useForm<EntryFormValues, unknown, EntryFormOutput>({
    resolver: zodResolver(entrySchema),
    defaultValues: toFormValues(editing),
    mode: 'onTouched',
  });

  // Ask before throwing away unsaved changes (back button, swipe or hardware back).
  usePreventRemove(isDirty && !isSubmitting, ({ data }) => {
    Alert.alert('Discard changes?', 'You have unsaved changes. Leave without saving?', [
      { text: 'Keep editing', style: 'cancel' },
      {
        text: 'Discard',
        style: 'destructive',
        onPress: () => navigation.dispatch(data.action),
      },
    ]);
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    try {
      if (entryId) await updateEntry(entryId, values);
      else await createEntry(values);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.goBack();
    } catch (error) {
      setSubmitError(getErrorMessage(error, 'Could not save this memory. Please try again.'));
    }
  });

  // The custom inputs can't receive focus, so after a failed save the button area says what
  // still needs fixing; it updates live and disappears once every field is valid.
  const invalidFields = FIELD_LABELS.filter(([name]) => errors[name]).map(([, label]) => label);

  const handleLocated = ({ coords, placeName }: LocatedPlace) => {
    setValue('location', coords, { shouldDirty: true });
    // Suggest the reverse-geocoded name, but never overwrite what the user typed.
    if (placeName && !getValues('place').trim()) {
      setValue('place', placeName, { shouldDirty: true, shouldValidate: true });
    }
  };

  if (entryId && !editing) {
    return (
      <EmptyView
        icon="trash-outline"
        title="Memory not found"
        message="This memory may have been deleted."
      />
    );
  }

  return (
    <KeyboardAwareScrollView contentContainerStyle={styles.content}>
      <Controller
        control={control}
        name="photo"
        render={({ field }) => (
          <Field label="Photo">
            <PhotoPicker value={field.value} onChange={field.onChange} />
          </Field>
        )}
      />

      <FormTextField
        control={control}
        name="title"
        label="Title"
        icon="bookmark-outline"
        placeholder="e.g. Sunrise at Rila Lakes"
        maxLength={60}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => placeRef.current?.focus()}
      />

      <FormTextField
        control={control}
        name="place"
        ref={placeRef}
        label="Place"
        icon="location-outline"
        placeholder="City, country or landmark"
        maxLength={80}
        returnKeyType="done"
      />

      <Controller
        control={control}
        name="location"
        render={({ field }) => (
          <Field label="GPS location" optional>
            <LocationField
              value={field.value}
              onLocated={handleLocated}
              onClear={() => field.onChange(null)}
            />
          </Field>
        )}
      />

      <Controller
        control={control}
        name="category"
        render={({ field, fieldState }) => (
          <Field label="Category" error={fieldState.error?.message}>
            <CategoryPicker
              value={field.value}
              onChange={(value) => {
                field.onChange(value);
                field.onBlur();
              }}
            />
          </Field>
        )}
      />

      <Controller
        control={control}
        name="visitedAt"
        render={({ field, fieldState }) => (
          <Field label="Date of visit" error={fieldState.error?.message}>
            <DateField
              value={field.value}
              onChange={field.onChange}
              maximumDate={new Date()}
              hasError={!!fieldState.error}
            />
          </Field>
        )}
      />

      <Controller
        control={control}
        name="rating"
        render={({ field, fieldState }) => (
          <Field label="Rating" error={fieldState.error?.message}>
            <View style={styles.ratingRow}>
              <StarRating
                value={field.value}
                size={34}
                onChange={(value) => {
                  field.onChange(value);
                  field.onBlur();
                }}
              />
              <Text style={styles.ratingLabel}>{RATING_LABELS[field.value]}</Text>
            </View>
          </Field>
        )}
      />

      <Controller
        control={control}
        name="isFavorite"
        render={({ field }) => (
          <SwitchRow
            label="Favorite"
            description="Show this memory in your Favorites tab"
            value={field.value}
            onValueChange={field.onChange}
          />
        )}
      />

      <FormTextField
        control={control}
        name="description"
        label="Notes"
        icon="create-outline"
        placeholder="What made this place special?"
        multiline
        maxLength={500}
      />

      {isSubmitted && invalidFields.length > 0 && (
        <ErrorBanner message={`Please check the ${joinWithAnd(invalidFields)} above.`} />
      )}
      <OfflineNotice message="You're offline. Your memory can be saved once you reconnect." />
      {submitError && <ErrorBanner message={submitError} />}

      <Button
        title={entryId ? 'Save changes' : 'Save memory'}
        icon="checkmark"
        loading={isSubmitting}
        onPress={() => onSubmit()}
      />
    </KeyboardAwareScrollView>
  );
}

interface FieldProps {
  label: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
}

/** Label + error wrapper for the custom (non-text) inputs. */
function Field({ label, error, optional, children }: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>
        {label}
        {optional && <Text style={styles.optional}> (optional)</Text>}
      </Text>
      {children}
      {error && (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
    paddingBottom: spacing.xxxl * 1.5,
  },
  field: {
    gap: spacing.sm,
  },
  label: typography.label,
  optional: {
    fontWeight: '400',
    color: colors.textMuted,
  },
  error: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.danger,
  },
  ratingRow: {
    gap: spacing.sm,
  },
  ratingLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
});
