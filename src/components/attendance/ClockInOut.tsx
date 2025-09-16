import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { MapPinIcon as LocationMarkerIcon, ExclamationTriangleIcon as ExclamationIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { getCurrentPosition, isWithinGeofence, formatDistance, Location } from '@/utils/location';
import apiClient from '@/lib/axios';

export default function ClockInOut() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [locationStatus, setLocationStatus] = useState<{
    isAllowed: boolean;
    distance?: string;
    locationName?: string;
    locationId?: string;
  } | null>(null);
  const [lastClockIn, setLastClockIn] = useState<Date | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Check location and fetch last clock in on mount
  useEffect(() => {
    checkLocation();
    fetchLastClockIn();
  }, []);

  const fetchLastClockIn = async () => {
    try {
      const response = await apiClient.get('/api/attendance/clock');
      if (response.data?.timeIn) {
        setLastClockIn(new Date(response.data.timeIn));
      }
    } catch (error) {
      console.error('Error fetching last clock in:', error);
    }
  };

  const checkLocation = async () => {
    try {
      setLoading(true);
      setError('');

      // Get current position
      const position = await getCurrentPosition();
      
      // Fetch allowed locations from API
      const response = await apiClient.get('/api/locations/allowed');
      const allowedLocations: Location[] = response.data;

      // Check if current location is within any geofence
      const result = isWithinGeofence(
        position.coords.latitude,
        position.coords.longitude,
        allowedLocations
      );

      if (result.nearestLocation) {
        const distance = formatDistance(
          position.coords.accuracy > 0 ? position.coords.accuracy : 0
        );
        
        setLocationStatus({
          isAllowed: result.isAllowed,
          distance,
          locationName: result.nearestLocation.name,
          locationId: result.nearestLocation.id,
        });
      } else {
        setLocationStatus({
          isAllowed: false,
          locationName: 'No nearby locations found',
        });
      }
    } catch (error: any) {
      setError(error.message || 'Failed to get location');
      setLocationStatus(null);
    } finally {
      setLoading(false);
    }
  };

  const handleClockInOut = async () => {
    try {
      setLoading(true);
      setError('');

      if (!locationStatus?.isAllowed) {
        setError('You must be at an allowed location to clock in/out');
        return;
      }

      const position = await getCurrentPosition();
      
      const response = await apiClient.post('/api/attendance/clock', {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        locationId: locationStatus.locationId,
        type: lastClockIn ? 'out' : 'in',
      });

      if (response.data.timeIn) {
        setLastClockIn(new Date(response.data.timeIn));
      } else {
        setLastClockIn(null);
      }

      // Refresh location status
      checkLocation();
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to record attendance');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-white shadow rounded-lg p-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900">
            {format(currentTime, 'HH:mm:ss')}
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {format(currentTime, 'EEEE, MMMM do, yyyy')}
          </p>
        </div>

        <div className="mt-6">
          {error && (
            <div className="rounded-md bg-red-50 p-4 mb-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <ExclamationIcon className="h-5 w-5 text-red-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-red-800">{error}</p>
                </div>
              </div>
            </div>
          )}

          <div className="rounded-md bg-gray-50 p-4 mb-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <LocationMarkerIcon className="h-5 w-5 text-gray-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-gray-700">
                  {loading ? (
                    'Checking location...'
                  ) : locationStatus ? (
                    <>
                      <span className={locationStatus.isAllowed ? 'text-green-600' : 'text-red-600'}>
                        {locationStatus.locationName}
                      </span>
                      {locationStatus.distance && (
                        <span className="text-gray-500"> • Accuracy: {locationStatus.distance}</span>
                      )}
                    </>
                  ) : (
                    'Location status unknown'
                  )}
                </p>
              </div>
            </div>
          </div>

          {lastClockIn && (
            <div className="rounded-md bg-green-50 p-4 mb-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <CheckCircleIcon className="h-5 w-5 text-green-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm text-green-800">
                    Clocked in at {format(lastClockIn, 'HH:mm')} on{' '}
                    {format(lastClockIn, 'MMMM do, yyyy')}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-center">
            <button
              onClick={handleClockInOut}
              disabled={loading || !locationStatus?.isAllowed}
              className={`
                px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white
                ${loading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : locationStatus?.isAllowed
                  ? lastClockIn
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-green-600 hover:bg-green-700'
                  : 'bg-gray-400 cursor-not-allowed'
                }
              `}
            >
              {loading
                ? 'Processing...'
                : lastClockIn
                ? 'Clock Out'
                : 'Clock In'}
            </button>
          </div>

          <div className="mt-4 text-center">
            <button
              onClick={checkLocation}
              disabled={loading}
              className="text-sm text-indigo-600 hover:text-indigo-500"
            >
              Refresh location
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}