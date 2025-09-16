import DashboardLayout from '@/components/layout/DashboardLayout';
import LocationManager from '@/components/locations/LocationManager';
import Head from 'next/head';

export default function LocationsPage() {
  return (
    <DashboardLayout>
      <Head>
        <title>Locations - Attendance Monitoring System</title>
      </Head>
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Manage Locations</h1>
        <div className="mt-6">
          <LocationManager />
        </div>
      </div>
    </DashboardLayout>
  );
}