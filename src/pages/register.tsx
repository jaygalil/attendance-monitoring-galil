import RegisterForm from '@/components/auth/RegisterForm';
import Head from 'next/head';

export default function Register() {
  return (
    <>
      <Head>
        <title>Register - Attendance Monitoring System</title>
        <meta name="description" content="Create an account for the attendance monitoring system" />
      </Head>
      <RegisterForm />
    </>
  );
}