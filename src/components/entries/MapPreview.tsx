import { useState } from 'react';
import { LayoutChangeEvent, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';

import { colors, radius } from '../../theme';
import type { Coordinates } from '../../types/entry';
import { tilesForViewport, TILE_SIZE } from '../../utils/geo';

const ZOOM = 14;
const PIN_SIZE = 38;
/**
 * Tiles are fetched one zoom level deeper and drawn at half size: the map shows the same area
 * as at ZOOM, but stays sharp on high-density screens.
 */
const DENSITY = 2;
const DRAWN_TILE_SIZE = TILE_SIZE / DENSITY;

/**
 * OpenStreetMap's standard tiles. Their usage policy asks apps to identify themselves with
 * their own User-Agent, to cache tiles (expo-image keeps them on disk) and to credit OSM.
 */
const tileUrl = (x: number, y: number, z: number) =>
  `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
const TILE_HEADERS = {
  'User-Agent': `Wayfarer/${Constants.expoConfig?.version ?? '1.0.0'} (React Native travel journal)`,
};
const COPYRIGHT_URL = 'https://www.openstreetmap.org/copyright';

interface MapPreviewProps {
  coordinates: Coordinates;
  height?: number;
  onPress?: () => void;
}

/**
 * A static map centred on a point, assembled from OpenStreetMap tiles. It needs no Google Maps API key,
 * so it works in Expo Go and in the release APK alike.
 */
export function MapPreview({ coordinates, height = 170, onPress }: MapPreviewProps) {
  const [width, setWidth] = useState(0);
  const tiles =
    width > 0
      ? tilesForViewport(coordinates, ZOOM + 1, width * DENSITY, height * DENSITY)
      : [];

  const handleLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'image'}
      accessibilityLabel="Map of the location"
      accessibilityHint={onPress ? 'Opens the location in your maps app' : undefined}
      style={[styles.container, { height }]}
      onLayout={handleLayout}
    >
      {tiles.map((tile) => (
        <Image
          key={tile.key}
          source={{ uri: tileUrl(tile.x, tile.y, tile.z), headers: TILE_HEADERS }}
          style={[styles.tile, { left: tile.left / DENSITY, top: tile.top / DENSITY }]}
          cachePolicy="disk"
          transition={200}
        />
      ))}
      <View style={styles.pin} pointerEvents="none">
        <Ionicons name="location" size={PIN_SIZE} color={colors.accent} />
      </View>
      <Text
        style={styles.attribution}
        accessibilityRole="link"
        onPress={() => Linking.openURL(COPYRIGHT_URL)}
      >
        © OpenStreetMap contributors
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderRadius: radius.md,
    backgroundColor: '#E8E4DA',
  },
  tile: {
    position: 'absolute',
    width: DRAWN_TILE_SIZE,
    height: DRAWN_TILE_SIZE,
  },
  pin: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    // Put the tip of the pin exactly on the coordinate.
    marginLeft: -PIN_SIZE / 2,
    marginTop: -PIN_SIZE + 3,
  },
  attribution: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    paddingHorizontal: 6,
    paddingVertical: 2,
    fontSize: 10,
    color: colors.textSecondary,
    backgroundColor: 'rgba(255,255,255,0.75)',
    borderTopLeftRadius: 6,
  },
});
