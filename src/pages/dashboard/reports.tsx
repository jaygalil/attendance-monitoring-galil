import DashboardLayout from '@/components/layout/DashboardLayout';
import ReportsGenerator from '@/components/reports/ReportsGenerator';
import Head from 'next/head';

export default function ReportsPage() {
  return (
    <DashboardLayout>
      <Head>
        <title>Reports - Attendance Monitoring System</title>
      </Head>
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Generate Reports</h1>
        <p className="mt-1 text-sm text-gray-500">
          Generate attendance reports in PDF or Excel format
        </p>
        <div className="mt-6">
          <ReportsGenerator />
        </div>
      </div>
    </DashboardLayout>
  );
}