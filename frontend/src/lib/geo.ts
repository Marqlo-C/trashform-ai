export interface BrowserLocation {
  lat: number;
  lng: number;
  city: string;
  region: string;
}

/** Ask the browser for the user's position. Resolves null if unavailable or declined. */
function position(timeoutMs: number): Promise<GeolocationPosition | null> {
  if (!('geolocation' in navigator)) return Promise.resolve(null);
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(resolve, () => resolve(null), {
      enableHighAccuracy: false, // city-level is plenty, and much faster
      timeout: timeoutMs,
      maximumAge: 10 * 60 * 1000,
    });
  });
}

/**
 * Browser geolocation plus a city name. Coordinates go to BigDataCloud's free
 * client-side reverse geocoder (no API key); if that fails we still return coordinates.
 */
export async function getBrowserLocation(timeoutMs = 10000): Promise<BrowserLocation | null> {
  const pos = await position(timeoutMs);
  if (!pos) return null;
  const lat = Math.round(pos.coords.latitude * 1000) / 1000; // ~100 m is enough; don't send more
  const lng = Math.round(pos.coords.longitude * 1000) / 1000;
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`;
    const res = await fetch(url);
    const data = await res.json();
    return { lat, lng, city: data.city || data.locality || '', region: data.principalSubdivision || '' };
  } catch {
    return { lat, lng, city: '', region: '' };
  }
}

/** Whether the user has already answered the permission prompt ('granted' | 'denied' | 'prompt'). */
export async function locationPermission(): Promise<PermissionState | 'unsupported'> {
  try {
    const status = await navigator.permissions.query({ name: 'geolocation' });
    return status.state;
  } catch {
    return 'unsupported';
  }
}
