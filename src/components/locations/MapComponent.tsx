import { useEffect, useRef, useState } from 'react';
import { Location } from '@/utils/location';

// Dynamic import to ensure Leaflet only loads on client
let L: any;
if (typeof window !== 'undefined') {
  L = require('leaflet');
  require('leaflet/dist/leaflet.css');
}


interface MapComponentProps {
  locations: Location[];
  onLocationAdd?: (location: Location) => void;
  onLocationUpdate?: (location: Location) => void;
  onLocationDelete?: (location: Location) => void;
  readOnly?: boolean;
}

export default function MapComponent({
  locations,
  onLocationAdd,
  onLocationUpdate,
  onLocationDelete,
  readOnly = false,
}: MapComponentProps) {
  const mapRef = useRef<any>(null);
  const markersRef = useRef<{ [key: string]: any }>({});
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  
  // Ensure component only renders on client
  useEffect(() => {
    setIsMounted(true);
  }, []);
  
  if (!isMounted) {
    return <div className="h-[600px] rounded-lg shadow-md bg-gray-100 animate-pulse flex items-center justify-center"><p className="text-gray-500">Loading map...</p></div>;
  }
  
  useEffect(() => {
    if (!L || !isMounted) return;
    
    // Initialize map
    if (!mapRef.current) {
      // Fix Leaflet marker icons for client-side rendering
      if (L.Icon && L.Icon.Default) {
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
          iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
        });
      }
      
      mapRef.current = L.map('map').setView([0, 0], 2);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(mapRef.current);

      // Add click handler for adding new locations
      if (!readOnly) {
        mapRef.current.on('click', handleMapClick);
      }
    }

    // Clean up on unmount
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [readOnly, isMounted]);

  // Update markers when locations change
  useEffect(() => {
    if (!L || !mapRef.current || !isMounted) return;

    // Clear existing markers
    Object.values(markersRef.current).forEach(marker => marker.remove());
    markersRef.current = {};

    // Add markers for each location
    locations.forEach(location => {
      const circle = L.circle(
        [location.latitude, location.longitude],
        {
          radius: location.radius,
          color: '#4F46E5',
          fillColor: '#4F46E5',
          fillOpacity: 0.2,
          weight: 2
        }
      ).addTo(mapRef.current!);

      // Add popup with location info
      circle.bindPopup(`
        <strong>${location.name}</strong><br>
        Radius: ${location.radius}m
      `);

      // Add click handler for editing
      if (!readOnly) {
        circle.on('click', (e) => {
          L.DomEvent.stopPropagation(e);
          setSelectedLocation(location);
        });
      }

      markersRef.current[`${location.latitude}-${location.longitude}`] = circle;
    });

    // Fit bounds if there are locations
    if (locations.length > 0) {
      const bounds = L.featureGroup(Object.values(markersRef.current)).getBounds();
      mapRef.current.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [locations, readOnly, isMounted]);

  const handleMapClick = (e: any) => {
    if (readOnly || !onLocationAdd) return;

    const newLocation: Location = {
      latitude: e.latlng.lat,
      longitude: e.latlng.lng,
      radius: 100, // Default radius in meters
      name: 'New Location'
    };

    onLocationAdd(newLocation);
  };

  return (
    <div className="relative">
      <div id="map" className="h-[600px] rounded-lg shadow-md" />
      
      {/* Location edit modal could be added here */}
    </div>
  );
}