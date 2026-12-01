/**
 * KIGIO LIVE â€” PRIVACY-PRESERVING COARSE GEOHASHING & SPATIAL UTILITIES
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Phase F1 Prompt 1)
 *
 * Capabilities:
 *  1. Standard Base32 Geohash Encoding / Decoding
 *  2. Coarse Geohash Resolution (~4.9km x 4.9km at 5 characters)
 *  3. Coordinate Coarsening (2-decimal rounding to ~1.1km)
 *  4. Strict Privacy: Exact raw GPS coordinates are never broadcast or exposed.
 */

const BASE32 = '0123456789bcdefghjkmnpqrstuvwxyz';

/**
 * Encodes latitude and longitude into a geohash string of specified length.
 * Precision guide:
 *  - 4 chars: ~39km x 19.5km
 *  - 5 chars: ~4.9km x 4.9km (Default: optimal for city-level live streamer proximity)
 *  - 6 chars: ~1.2km x 0.6km
 */
export function encodeGeohash(latitude: number, longitude: number, precision: number = 5): string {
  if (isNaN(latitude) || isNaN(longitude)) {
    throw new Error('Invalid coordinates: latitude and longitude must be numbers.');
  }

  if (latitude < -90 || latitude > 90) {
    throw new Error(`Latitude ${latitude} is out of bounds (-90 to +90).`);
  }

  if (longitude < -180 || longitude > 180) {
    throw new Error(`Longitude ${longitude} is out of bounds (-180 to +180).`);
  }

  let latMin = -90.0;
  let latMax = 90.0;
  let lonMin = -180.0;
  let lonMax = 180.0;

  let geohash = '';
  let isEven = true;
  let bit = 0;
  let ch = 0;

  while (geohash.length < precision) {
    let mid: number;
    if (isEven) {
      mid = (lonMin + lonMax) / 2.0;
      if (longitude >= mid) {
        ch |= (1 << (4 - bit));
        lonMin = mid;
      } else {
        lonMax = mid;
      }
    } else {
      mid = (latMin + latMax) / 2.0;
      if (latitude >= mid) {
        ch |= (1 << (4 - bit));
        latMin = mid;
      } else {
        latMax = mid;
      }
    }

    isEven = !isEven;
    if (bit < 4) {
      bit++;
    } else {
      geohash += BASE32[ch];
      bit = 0;
      ch = 0;
    }
  }

  return geohash;
}

/**
 * Coarsens coordinate to specified decimal places (~2 decimals = ~1.1km precision)
 * to prevent micro-tracking and protect streamer safety.
 */
export function coarsenCoordinate(coord: number, decimals: number = 2): number {
  const factor = Math.pow(10, decimals);
  return Math.round(coord * factor) / factor;
}

/**
 * Computes bounding box for a given geohash.
 */
export function decodeGeohashBbox(geohash: string): {
  minLat: number;
  maxLat: number;
  minLon: number;
  maxLon: number;
} {
  let latMin = -90.0;
  let latMax = 90.0;
  let lonMin = -180.0;
  let lonMax = 180.0;
  let isEven = true;

  const lower = geohash.toLowerCase();
  for (let i = 0; i < lower.length; i++) {
    const c = lower[i];
    const cd = BASE32.indexOf(c);
    if (cd === -1) {
      throw new Error(`Invalid character "${c}" in geohash`);
    }

    for (let mask = 16; mask > 0; mask >>= 1) {
      if (isEven) {
        const mid = (lonMin + lonMax) / 2.0;
        if ((cd & mask) !== 0) {
          lonMin = mid;
        } else {
          lonMax = mid;
        }
      } else {
        const mid = (latMin + latMax) / 2.0;
        if ((cd & mask) !== 0) {
          latMin = mid;
        } else {
          latMax = mid;
        }
      }
      isEven = !isEven;
    }
  }

  return { minLat: latMin, maxLat: latMax, minLon: lonMin, maxLon: lonMax };
}

/**
 * Rough Haversine distance in kilometers between two sets of coordinates.
 */
export function calculateRoughDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180.0;
  const dLon = ((lon2 - lon1) * Math.PI) / 180.0;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180.0) *
      Math.cos((lat2 * Math.PI) / 180.0) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

/**
 * Formats a distance into a privacy-preserving human-friendly label.
 */
export function formatProximity(distanceKm: number): string {
  if (distanceKm < 1.0) {
    return '< 1 km';
  }
  return `${distanceKm.toFixed(1)} km`;
}
