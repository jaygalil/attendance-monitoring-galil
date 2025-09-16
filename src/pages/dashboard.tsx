import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { 
  ClockIcon, 
  CalendarIcon, 
  ChartBarIcon, 
  UserGroupIcon,
  MapPinIcon,
  BellIcon,
  CogIcon,
  ArrowTrendingUpIcon
} from '@heroicons/react/24/outline';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@/components/ui';
import DashboardLayout from '@/components/layout/DashboardLayout';

interface DashboardStats {
  totalHours: string;
  todayStatus: string;
  weeklyAverage: string;
  lateCount: number;
}

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState<DashboardStats>({
    totalHours: '168.5',
    todayStatus: 'Clocked In',
    weeklyAverage: '8.2',
    lateCount: 2
  });
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/auth/login');
      return;
    }

    // Simulate user data loading
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    } else {
      // Mock user data
      setUser({ 
        name: 'John Doe', 
        email: 'john.doe@company.com',
        role: 'Employee',
        avatar: 'JD'
      });
    }
    
    setIsLoading(false);
  }, [router]);

  useEffect(() => {
    // Update current time every second
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleClockInOut = () => {
    // Handle clock in/out logic
    console.log('Clock in/out clicked');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center gradient-mesh">
        <div className="text-center text-white animate-fade-in">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold mb-2">Loading Dashboard...</h2>
          <p className="text-white/80">Please wait while we prepare your workspace</p>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-3xl p-8 text-white animate-fade-in">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="mb-6 md:mb-0">
              <h1 className="text-3xl md:text-4xl font-bold mb-2">
                Welcome back, {user?.name || 'User'}! 👋
              </h1>
              <p className="text-white/90 text-lg">
                Ready to track your time and boost productivity?
              </p>
              <div className="mt-4 text-white/80">
                <p className="text-sm font-medium">
                  {currentTime.toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
                <p className="text-2xl font-bold font-mono">
                  {currentTime.toLocaleTimeString('en-US', {
                    hour12: false,
                  })}
                </p>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                onClick={handleClockInOut}
                size="lg"
                className="bg-white text-indigo-600 hover:bg-gray-100 shadow-xl"
              >
                <ClockIcon className="h-5 w-5 mr-2" />
                Clock {stats.todayStatus === 'Clocked In' ? 'Out' : 'In'}
              </Button>
              
              <Button 
                variant="ghost"
                size="lg"
                className="text-white border-white/30 hover:bg-white/10"
              >
                <MapPinIcon className="h-5 w-5 mr-2" />
                Check Location
              </Button>
            </div>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-slide-up">
          <Card variant="elevated" hover className="group">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Today's Status</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.todayStatus}</p>
                  <p className="text-xs text-green-600 mt-1">On time arrival</p>
                </div>
                <div className="p-3 bg-green-100 rounded-xl group-hover:scale-110 transition-transform">
                  <ClockIcon className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card variant="elevated" hover className="group">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Total Hours</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalHours}h</p>
                  <p className="text-xs text-blue-600 mt-1">This month</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-xl group-hover:scale-110 transition-transform">
                  <ChartBarIcon className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card variant="elevated" hover className="group">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Weekly Average</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.weeklyAverage}h</p>
                  <p className="text-xs text-indigo-600 mt-1">Per day</p>
                </div>
                <div className="p-3 bg-indigo-100 rounded-xl group-hover:scale-110 transition-transform">
                  <CalendarIcon className="h-6 w-6 text-indigo-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card variant="elevated" hover className="group">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Late Arrivals</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.lateCount}</p>
                  <p className="text-xs text-orange-600 mt-1">This month</p>
                </div>
                <div className="p-3 bg-orange-100 rounded-xl group-hover:scale-110 transition-transform">
                  <BellIcon className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Activity */}
          <Card variant="elevated" className="animate-slide-up" style={{animationDelay: '0.1s'}}>
            <CardHeader>
              <CardTitle className="flex items-center">
                <ArrowTrendingUpIcon className="h-5 w-5 mr-2 text-indigo-600" />
                Recent Activity
              </CardTitle>
              <CardDescription>Your latest attendance records</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { date: 'Today', time: '09:00 AM', action: 'Clock In', status: 'on-time' },
                  { date: 'Yesterday', time: '05:30 PM', action: 'Clock Out', status: 'on-time' },
                  { date: 'Yesterday', time: '08:55 AM', action: 'Clock In', status: 'on-time' },
                  { date: 'Dec 14', time: '09:15 AM', action: 'Clock In', status: 'late' },
                ].map((activity, index) => (
                  <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                    <div className="flex items-center">
                      <div className={`w-2 h-2 rounded-full mr-3 ${
                        activity.status === 'on-time' ? 'bg-green-400' : 'bg-orange-400'
                      }`}></div>
                      <div>
                        <p className="font-medium text-gray-900">{activity.action}</p>
                        <p className="text-sm text-gray-500">{activity.date}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-sm font-medium text-gray-900">{activity.time}</p>
                      <p className={`text-xs capitalize ${
                        activity.status === 'on-time' ? 'text-green-600' : 'text-orange-600'
                      }`}>
                        {activity.status.replace('-', ' ')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card variant="elevated" className="animate-slide-up" style={{animationDelay: '0.2s'}}>
            <CardHeader>
              <CardTitle className="flex items-center">
                <CogIcon className="h-5 w-5 mr-2 text-indigo-600" />
                Quick Actions
              </CardTitle>
              <CardDescription>Common tasks and shortcuts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Button 
                  variant="outline" 
                  className="h-16 flex-col space-y-1 hover:bg-indigo-50 hover:border-indigo-200"
                  onClick={() => router.push('/dashboard/reports')}
                >
                  <ChartBarIcon className="h-6 w-6 text-indigo-600" />
                  <span className="text-sm font-medium">View Reports</span>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-16 flex-col space-y-1 hover:bg-green-50 hover:border-green-200"
                  onClick={() => router.push('/dashboard/locations')}
                >
                  <MapPinIcon className="h-6 w-6 text-green-600" />
                  <span className="text-sm font-medium">Locations</span>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-16 flex-col space-y-1 hover:bg-purple-50 hover:border-purple-200"
                  onClick={() => router.push('/dashboard/profile')}
                >
                  <UserGroupIcon className="h-6 w-6 text-purple-600" />
                  <span className="text-sm font-medium">Profile</span>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-16 flex-col space-y-1 hover:bg-orange-50 hover:border-orange-200"
                >
                  <CalendarIcon className="h-6 w-6 text-orange-600" />
                  <span className="text-sm font-medium">Calendar</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
