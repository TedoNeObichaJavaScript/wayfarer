import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';

import { ImageSource, useImagePicker } from '../../hooks/useImagePicker';
import { colors, radius, spacing } from '../../theme';
import { Button } from '../ui/Button';

interface PhotoPickerProps {
  value: string | null;
  onChange: (photo: string | null) => void;
}

export function PhotoPicker({ value, onChange }: PhotoPickerProps) {
  const { pickImage, processing } = useImagePicker({ aspect: [4, 3], maxWidth: 1080 });

  const choose = async (source: ImageSource) => {
    const photo = await pickImage(source);
    if (photo) onChange(photo);
  };

  return (
    <View style={styles.container}>
      {value ? (
        <Image
          source={{ uri: value }}
          style={styles.preview}
          contentFit="cover"
          transition={200}
          accessibilityLabel="Selected photo"
        />
      ) : (
        <View style={[styles.preview, styles.placeholder]}>
          <Ionicons name="image-outline" size={36} color={colors.textMuted} />
          <Text style={styles.placeholderText}>Add a photo of the place</Text>
        </View>
      )}

      {processing && (
        <View style={styles.processing}>
          <ActivityIndicator color={colors.white} size="large" />
          <Text style={styles.processingText}>Preparing photo…</Text>
        </View>
      )}

      <View style={styles.actions}>
        <Button
          title="Camera"
          icon="camera-outline"
          variant="secondary"
          style={styles.action}
          disabled={processing}
          onPress={() => choose('camera')}
        />
        <Button
          title="Gallery"
          icon="images-outline"
          variant="secondary"
          style={styles.action}
          disabled={processing}
          onPress={() => choose('library')}
        />
        {value && (
          <Button
            title="Remove"
            variant="danger"
            disabled={processing}
            onPress={() => onChange(null)}
            accessibilityLabel="Remove photo"
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  preview: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.border,
  },
  placeholderText: {
    color: colors.textMuted,
    fontSize: 15,
  },
  processing: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    aspectRatio: 4 / 3,
    borderRadius: radius.lg,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  processingText: {
    color: colors.white,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  action: {
    flex: 1,
    paddingHorizontal: spacing.md,
  },
});
