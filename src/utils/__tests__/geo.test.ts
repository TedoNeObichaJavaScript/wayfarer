import { formatCoordinates, mapsUrl, project, TILE_SIZE, tilesForViewport } from '../geo';

describe('formatCoordinates', () => {
  it('uses hemispheres instead of signs', () => {
    expect(formatCoordinates({ latitude: 42.69771, longitude: 23.32187 })).toBe(
      '42.6977° N, 23.3219° E',
    );
    expect(formatCoordinates({ latitude: -33.8688, longitude: -70.6693 })).toBe(
      '33.8688° S, 70.6693° W',
    );
  });
});

describe('mapsUrl', () => {
  it('builds a universal Google Maps search link', () => {
    expect(mapsUrl({ latitude: 1.5, longitude: -2 })).toBe(
      'https://www.google.com/maps/search/?api=1&query=1.5,-2',
    );
  });
});

describe('project', () => {
  it('maps (0, 0) to the centre of the world', () => {
    expect(project({ latitude: 0, longitude: 0 }, 0)).toEqual({ x: 128, y: 128 });
    const z3 = project({ latitude: 0, longitude: 0 }, 3);
    expect(z3.x).toBeCloseTo(1024);
    expect(z3.y).toBeCloseTo(1024);
  });

  it('puts the north-west corner at the origin', () => {
    const { x, y } = project({ latitude: 85.0511, longitude: -180 }, 2);
    expect(x).toBeCloseTo(0);
    expect(y).toBeCloseTo(0, 0);
  });
});

describe('tilesForViewport', () => {
  const sofia = { latitude: 42.6977, longitude: 23.3219 };

  it('covers the whole viewport', () => {
    const tiles = tilesForViewport(sofia, 14, 360, 170);
    const left = Math.min(...tiles.map((t) => t.left));
    const top = Math.min(...tiles.map((t) => t.top));
    const right = Math.max(...tiles.map((t) => t.left + TILE_SIZE));
    const bottom = Math.max(...tiles.map((t) => t.top + TILE_SIZE));
    expect(left).toBeLessThanOrEqual(0);
    expect(top).toBeLessThanOrEqual(0);
    expect(right).toBeGreaterThanOrEqual(360);
    expect(bottom).toBeGreaterThanOrEqual(170);
  });

  it('places the coordinate at the centre of the viewport', () => {
    const zoom = 14;
    const { x, y } = project(sofia, zoom);
    const [first] = tilesForViewport(sofia, zoom, 360, 170);
    // Pixel position of the point inside the first tile, shifted by that tile's offset.
    expect(first.left + (x - first.x * TILE_SIZE)).toBeCloseTo(180);
    expect(first.top + (y - first.y * TILE_SIZE)).toBeCloseTo(85);
  });

  it('wraps tile columns across the antimeridian', () => {
    const tiles = tilesForViewport({ latitude: 0, longitude: 179.99 }, 2, 512, 256);
    for (const tile of tiles) {
      expect(tile.x).toBeGreaterThanOrEqual(0);
      expect(tile.x).toBeLessThan(4);
    }
  });
});
