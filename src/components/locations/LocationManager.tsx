import { useState, useEffect } from 'react';
import { Dialog } from '@headlessui/react';
import { MapPinIcon as LocationMarkerIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { useForm } from 'react-hook-form';
import dynamic from 'next/dynamic';
import { Location } from '@/utils/location';
import apiClient from '@/lib/axios';

// Dynamically import MapComponent with no SSR
const MapComponent = dynamic(() => import('./MapComponent'), {
  ssr: false,
  loading: () => <div className="h-[600px] rounded-lg shadow-md bg-gray-100 animate-pulse flex items-center justify-center"><p className="text-gray-500">Loading map...</p></div>
});

interface LocationFormData {
  name: string;
  radius: number;
  latitude: number;
  longitude: number;
}

export default function LocationManager() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<LocationFormData>();

  useEffect(() => {
    fetchLocations();
  }, []);

  const fetchLocations = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/api/locations');
      setLocations(response.data);
    } catch (error) {
      setError('Failed to fetch locations');
    } finally {
      setLoading(false);
    }
  };

  const handleLocationAdd = (location: Location) => {
    setSelectedLocation(null);
    setValue('name', '');
    setValue('radius', 100);
    setValue('latitude', location.latitude);
    setValue('longitude', location.longitude);
    setIsModalOpen(true);
  };

  const handleLocationEdit = (location: Location) => {
    setSelectedLocation(location);
    setValue('name', location.name);
    setValue('radius', location.radius);
    setValue('latitude', location.latitude);
    setValue('longitude', location.longitude);
    setIsModalOpen(true);
  };

  const handleLocationDelete = async (location: Location) => {
    if (!window.confirm('Are you sure you want to delete this location?')) {
      return;
    }

    try {
      await apiClient.delete(`/api/locations/${location.id}`);
      setLocations(locations.filter(l => l.id !== location.id));
    } catch (error) {
      setError('Failed to delete location');
    }
  };

  const onSubmit = async (data: LocationFormData) => {
    try {
      setLoading(true);
      setError('');

      if (selectedLocation) {
        // Update existing location
        const response = await apiClient.put(`/api/locations/${selectedLocation.id}`, data);
        setLocations(locations.map(l => 
          l.id === selectedLocation.id ? response.data : l
        ));
      } else {
        // Create new location
        const response = await apiClient.post('/api/locations', data);
        setLocations([...locations, response.data]);
      }

      setIsModalOpen(false);
      reset();
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to save location');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-md bg-red-50 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <LocationMarkerIcon className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-red-800">{error}</p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white shadow rounded-lg">
        <MapComponent
          locations={locations}
          onLocationAdd={handleLocationAdd}
          onLocationUpdate={handleLocationEdit}
          onLocationDelete={handleLocationDelete}
        />
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-4 py-5 sm:p-6">
          <div className="sm:flex sm:items-center">
            <div className="sm:flex-auto">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Allowed Locations
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Manage locations where employees can clock in and out
              </p>
            </div>
          </div>
          
          <div className="mt-4">
            <div className="flex flex-col">
              <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                  <table className="min-w-full divide-y divide-gray-300">
                    <thead>
                      <tr>
                        <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900">
                          Name
                        </th>
                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                          Radius
                        </th>
                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                          Coordinates
                        </th>
                        <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                          <span className="sr-only">Actions</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {locations.map((location) => (
                        <tr key={location.id}>
                          <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900">
                            {location.name}
                          </td>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                            {location.radius}m
                          </td>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                            {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                          </td>
                          <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                            <button
                              onClick={() => handleLocationEdit(location)}
                              className="text-indigo-600 hover:text-indigo-900 mr-4"
                            >
                              <PencilIcon className="h-5 w-5" />
                              <span className="sr-only">Edit</span>
                            </button>
                            <button
                              onClick={() => handleLocationDelete(location)}
                              className="text-red-600 hover:text-red-900"
                            >
                              <TrashIcon className="h-5 w-5" />
                              <span className="sr-only">Delete</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Dialog
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        className="fixed z-10 inset-0 overflow-y-auto"
      >
        <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
          <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />

          <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
            &#8203;
          </span>

          <div className="relative inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
            <form onSubmit={handleSubmit(onSubmit)}>
              <div>
                <div className="mt-3 sm:mt-5">
                  <Dialog.Title as="h3" className="text-lg leading-6 font-medium text-gray-900">
                    {selectedLocation ? 'Edit Location' : 'Add New Location'}
                  </Dialog.Title>
                  <div className="mt-2 space-y-4">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                        Location Name
                      </label>
                      <input
                        type="text"
                        {...register('name', { required: 'Name is required' })}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                      {errors.name && (
                        <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="radius" className="block text-sm font-medium text-gray-700">
                        Radius (meters)
                      </label>
                      <input
                        type="number"
                        {...register('radius', {
                          required: 'Radius is required',
                          min: { value: 10, message: 'Minimum radius is 10 meters' },
                          max: { value: 1000, message: 'Maximum radius is 1000 meters' }
                        })}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                      {errors.radius && (
                        <p className="mt-1 text-sm text-red-600">{errors.radius.message}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="latitude" className="block text-sm font-medium text-gray-700">
                          Latitude
                        </label>
                        <input
                          type="number"
                          step="any"
                          {...register('latitude', { required: 'Latitude is required' })}
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          readOnly
                        />
                      </div>

                      <div>
                        <label htmlFor="longitude" className="block text-sm font-medium text-gray-700">
                          Longitude
                        </label>
                        <input
                          type="number"
                          step="any"
                          {...register('longitude', { required: 'Longitude is required' })}
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          readOnly
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:col-start-2 sm:text-sm"
                >
                  {loading ? 'Saving...' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    reset();
                  }}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:col-start-1 sm:text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </Dialog>
    </div>
  );
}