import { useCallback, useState } from 'react';
import { Alert, Linking } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

import { compressToDataUri } from '../utils/image';

export type ImageSource = 'camera' | 'library';

interface Options {
  aspect: [number, number];
  maxWidth: number;
  quality?: number;
}

function explainDeniedPermission(source: ImageSource) {
  const what = source === 'camera' ? 'camera' : 'photo library';
  Alert.alert(
    `Allow ${what} access`,
    `Wayfarer needs access to your ${what} to add a photo. You can enable it in Settings.`,
    [
      { text: 'Not now', style: 'cancel' },
      { text: 'Open Settings', onPress: () => Linking.openSettings() },
    ],
  );
}

/**
 * Native feature: takes a photo with the camera or picks one from the gallery, lets the user
 * crop it, then compresses it into a data URI ready to be saved in Firestore.
 */
export function useImagePicker({ aspect, maxWidth, quality = 0.6 }: Options) {
  const [processing, setProcessing] = useState(false);

  const pickImage = useCallback(
    async (source: ImageSource): Promise<string | null> => {
      const permission =
        source === 'camera'
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        explainDeniedPermission(source);
        return null;
      }

      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect,
        quality: 1, // compression happens after resizing, below
      };
      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync(options)
          : await ImagePicker.launchImageLibraryAsync(options);
      if (result.canceled || !result.assets[0]) return null;

      setProcessing(true);
      try {
        const asset = result.assets[0];
        return await compressToDataUri(asset.uri, { width: asset.width, maxWidth, quality });
      } catch {
        Alert.alert('Photo not added', 'That photo could not be processed. Try another one.');
        return null;
      } finally {
        setProcessing(false);
      }
    },
    [aspect, maxWidth, quality],
  );

  return { pickImage, processing };
}
