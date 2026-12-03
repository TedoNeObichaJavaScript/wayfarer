import type { Coordinates } from '../types/entry';

/** "42.6977° N, 23.3219° E" */
export function formatCoordinates({ latitude, longitude }: Coordinates): string {
  const lat = `${Math.abs(latitude).toFixed(4)}° ${latitude >= 0 ? 'N' : 'S'}`;
  const lng = `${Math.abs(longitude).toFixed(4)}° ${longitude >= 0 ? 'E' : 'W'}`;
  return `${lat}, ${lng}`;
}

/** Universal link that opens Google Maps (app or browser) at the given point. */
export function mapsUrl({ latitude, longitude }: Coordinates): string {
  return `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
}

export const TILE_SIZE = 256;

/**
 * Web-Mercator projection: converts coordinates into global pixel coordinates at a zoom level,
 * which tells us which map tiles to draw and where the pin goes.
 */
export function project({ latitude, longitude }: Coordinates, zoom: number) {
  const scale = TILE_SIZE * 2 ** zoom;
  const clampedLat = Math.max(Math.min(latitude, 85.0511), -85.0511);
  const sin = Math.sin((clampedLat * Math.PI) / 180);
  return {
    x: ((longitude + 180) / 360) * scale,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale,
  };
}

export interface Tile {
  key: string;
  x: number;
  y: number;
  z: number;
  /** Position of the tile's top-left corner inside the viewport, in points. */
  left: number;
  top: number;
}

/** Lists the tiles needed to fill a `width` × `height` viewport centred on `center`. */
export function tilesForViewport(
  center: Coordinates,
  zoom: number,
  width: number,
  height: number,
): Tile[] {
  const { x: cx, y: cy } = project(center, zoom);
  const originX = cx - width / 2;
  const originY = cy - height / 2;
  const maxIndex = 2 ** zoom - 1;
  const tiles: Tile[] = [];

  const firstX = Math.floor(originX / TILE_SIZE);
  const lastX = Math.floor((originX + width) / TILE_SIZE);
  const firstY = Math.max(0, Math.floor(originY / TILE_SIZE));
  const lastY = Math.min(maxIndex, Math.floor((originY + height) / TILE_SIZE));

  for (let ty = firstY; ty <= lastY; ty++) {
    for (let tx = firstX; tx <= lastX; tx++) {
      // Wrap horizontally across the antimeridian.
      const wrappedX = ((tx % (maxIndex + 1)) + maxIndex + 1) % (maxIndex + 1);
      tiles.push({
        key: `${zoom}-${tx}-${ty}`,
        x: wrappedX,
        y: ty,
        z: zoom,
        left: tx * TILE_SIZE - originX,
        top: ty * TILE_SIZE - originY,
      });
    }
  }
  return tiles;
}
