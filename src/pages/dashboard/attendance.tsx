import DashboardLayout from '@/components/layout/DashboardLayout';
import ClockInOut from '@/components/attendance/ClockInOut';
import Head from 'next/head';

export default function AttendancePage() {
  return (
    <DashboardLayout>
      <Head>
        <title>Clock In/Out - Attendance Monitoring System</title>
      </Head>
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Clock In/Out</h1>
        <div className="mt-6">
          <ClockInOut />
        </div>
      </div>
    </DashboardLayout>
  );
}