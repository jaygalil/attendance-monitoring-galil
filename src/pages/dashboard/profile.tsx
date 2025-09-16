import DashboardLayout from '@/components/layout/DashboardLayout';
import ProfileManager from '@/components/profile/ProfileManager';
import Head from 'next/head';

export default function ProfilePage() {
  return (
    <DashboardLayout>
      <Head>
        <title>Profile - Attendance Monitoring System</title>
      </Head>
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Profile Settings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your account settings and registered devices
        </p>
        <div className="mt-6">
          <ProfileManager />
        </div>
      </div>
    </DashboardLayout>
  );
}