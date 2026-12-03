import { Ref } from 'react';
import type { TextInputInstance } from 'react-native';
import { Control, Controller, FieldPath, FieldValues } from 'react-hook-form';

import { TextField, TextFieldProps } from './TextField';

type FormTextFieldProps<T extends FieldValues> = Omit<
  TextFieldProps,
  'value' | 'onChangeText' | 'error'
> & {
  control: Control<T>;
  name: FieldPath<T>;
};

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value);
  else if (ref) ref.current = value;
}

/**
 * A TextField bound to react-hook-form: value, change, blur and error message are wired up.
 * The caller's `ref` (e.g. to focus the next field) is merged with the form's own ref, which
 * react-hook-form uses to focus the first invalid field on submit.
 */
export function FormTextField<T extends FieldValues>({
  control,
  name,
  ref,
  ...fieldProps
}: FormTextFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState: { error } }) => (
        <TextField
          {...fieldProps}
          ref={(instance: TextInputInstance | null) => {
            field.ref(instance);
            assignRef(ref, instance);
          }}
          value={field.value ?? ''}
          onChangeText={field.onChange}
          onBlur={field.onBlur}
          error={error?.message}
        />
      )}
    />
  );
}
