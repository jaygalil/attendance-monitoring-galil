import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { ClockIcon } from '@heroicons/react/24/outline';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (token) {
      router.push('/dashboard');
    } else {
      router.push('/auth/login');
    }
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center gradient-mesh">
      <div className="text-center text-white animate-fade-in">
        <div className="flex items-center justify-center mb-6">
          <div className="p-4 bg-white/10 backdrop-blur-sm rounded-2xl animate-pulse-slow">
            <ClockIcon className="h-12 w-12 text-white" />
          </div>
        </div>
        <h2 className="text-3xl font-bold mb-2">AttendanceHub</h2>
        <p className="text-white/80 text-lg">Redirecting to your workspace...</p>
        <div className="mt-6">
          <div className="w-12 h-1 bg-white/30 rounded-full mx-auto overflow-hidden">
            <div className="h-full bg-white rounded-full animate-pulse"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
