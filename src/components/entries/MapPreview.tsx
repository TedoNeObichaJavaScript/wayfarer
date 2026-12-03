import { useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';

import { colors, radius } from '../../theme';
import type { Coordinates } from '../../types/entry';
import { tilesForViewport, TILE_SIZE } from '../../utils/geo';

const ZOOM = 14;
const PIN_SIZE = 38;
const SUBDOMAINS = ['a', 'b', 'c', 'd'];

/** OpenStreetMap data rendered by CARTO; @2x tiles stay sharp on high-density screens. */
const tileUrl = (x: number, y: number, z: number) =>
  `https://${SUBDOMAINS[(x + y) % SUBDOMAINS.length]}.basemaps.cartocdn.com/rastertiles/voyager/${z}/${x}/${y}@2x.png`;

interface MapPreviewProps {
  coordinates: Coordinates;
  height?: number;
  onPress?: () => void;
}

/**
 * A static map centred on a point, assembled from map tiles. It needs no Google Maps API key,
 * so it works in Expo Go and in the release APK alike.
 */
export function MapPreview({ coordinates, height = 170, onPress }: MapPreviewProps) {
  const [width, setWidth] = useState(0);
  const tiles = width > 0 ? tilesForViewport(coordinates, ZOOM, width, height) : [];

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
          source={{ uri: tileUrl(tile.x, tile.y, tile.z) }}
          style={[styles.tile, { left: tile.left, top: tile.top }]}
          cachePolicy="disk"
          transition={200}
        />
      ))}
      <View style={styles.pin} pointerEvents="none">
        <Ionicons name="location" size={PIN_SIZE} color={colors.accent} />
      </View>
      <Text style={styles.attribution}>© OpenStreetMap © CARTO</Text>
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
    width: TILE_SIZE,
    height: TILE_SIZE,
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
