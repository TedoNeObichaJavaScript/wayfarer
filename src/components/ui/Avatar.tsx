import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';

import { colors } from '../../theme';

interface AvatarProps {
  name: string;
  photo: string | null;
  size?: number;
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export function Avatar({ name, photo, size = 44 }: AvatarProps) {
  const dimensions = { width: size, height: size, borderRadius: size / 2 };

  if (photo) {
    return (
      <Image
        source={{ uri: photo }}
        style={[styles.image, dimensions]}
        contentFit="cover"
        transition={150}
        accessibilityLabel={`${name}'s profile photo`}
      />
    );
  }

  return (
    <View style={[styles.fallback, dimensions]} accessibilityLabel={`${name}'s avatar`}>
      <Text style={[styles.initials, { fontSize: size * 0.38 }]}>{initials(name) || '?'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    backgroundColor: colors.surfaceMuted,
  },
  fallback: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: colors.white,
    fontWeight: '700',
  },
});
