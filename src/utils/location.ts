export interface Location {
  id?: string;
  latitude: number;
  longitude: number;
  radius: number; // in meters
  name: string;
}

export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) *
    Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}

export function isWithinGeofence(
  currentLat: number, 
  currentLon: number, 
  allowedLocations: Location[]
): { isAllowed: boolean; nearestLocation?: Location } {
  let nearestLocation: Location | undefined;
  let shortestDistance = Infinity;

  for (const location of allowedLocations) {
    const distance = calculateDistance(
      currentLat,
      currentLon,
      location.latitude,
      location.longitude
    );

    if (distance < shortestDistance) {
      shortestDistance = distance;
      nearestLocation = location;
    }

    if (distance <= location.radius) {
      return { isAllowed: true, nearestLocation: location };
    }
  }

  return { isAllowed: false, nearestLocation };
}

export function getCurrentPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser'));
      return;
    }

    const options = {
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 0
    };

    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });
}

export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
}