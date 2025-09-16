interface DeviceInfo {
  userAgent: string;
  platform: string;
  language: string;
  screenResolution: string;
  fingerprint: string;
}

export function generateDeviceFingerprint(): string {
  const components = [
    navigator.userAgent,
    navigator.language,
    screen.width,
    screen.height,
    new Date().getTimezoneOffset(),
    navigator.hardwareConcurrency,
    (navigator as any).deviceMemory || 'unknown',
    navigator.platform,
  ];

  return btoa(components.join('|'));
}

export function getDeviceInfo(): DeviceInfo {
  return {
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    language: navigator.language,
    screenResolution: `${screen.width}x${screen.height}`,
    fingerprint: generateDeviceFingerprint(),
  };
}