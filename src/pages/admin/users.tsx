import React from 'react';
import { GetServerSideProps } from 'next';
import Head from 'next/head';
import DashboardLayout from '@/components/layout/DashboardLayout';
import UserManagement from '@/components/admin/UserManagement';

interface AdminUsersPageProps {
  // Add any props you might need from server-side
}

const AdminUsersPage: React.FC<AdminUsersPageProps> = () => {
  return (
    <>
      <Head>
        <title>User Management - Attendance Monitoring</title>
        <meta name="description" content="Manage user accounts and permissions" />
      </Head>
      
      <DashboardLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              User Management
            </h1>
            <p className="mt-2 text-sm text-gray-700">
              Manage user accounts, roles, and permissions for the attendance monitoring system.
            </p>
          </div>
          
          <UserManagement />
        </div>
      </DashboardLayout>
    </>
  );
};

// Optional: Add authentication/authorization check
export const getServerSideProps: GetServerSideProps = async (context) => {
  // Example: Check if user is authenticated and has admin privileges
  // const session = await getSession({ req: context.req });
  
  // if (!session || session.user.role !== 'SUPER_ADMIN') {
  //   return {
  //     redirect: {
  //       destination: '/auth/login',
  //       permanent: false,
  //     },
  //   };
  // }

  return {
    props: {},
  };
};

export default AdminUsersPage;
