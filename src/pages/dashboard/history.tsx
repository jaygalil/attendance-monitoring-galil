import DashboardLayout from '@/components/layout/DashboardLayout';
import AttendanceHistory from '@/components/attendance/AttendanceHistory';
import Head from 'next/head';

export default function AttendanceHistoryPage() {
  return (
    <DashboardLayout>
      <Head>
        <title>Attendance History - Attendance Monitoring System</title>
      </Head>
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Attendance History</h1>
        <div className="mt-6">
          <AttendanceHistory />
        </div>
      </div>
    </DashboardLayout>
  );
}