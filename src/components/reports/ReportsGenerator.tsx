import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { ArrowDownTrayIcon as DocumentDownloadIcon } from '@heroicons/react/24/outline';
import { DateRange } from '@/utils/date';
import { generatePDFReport, generateExcelReport } from '@/utils/reports';
import apiClient from '@/lib/axios';

interface ReportFormData {
  reportType: string;
  dateRange: DateRange;
  department: string;
  title: string;
}

export default function ReportsGenerator() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [departments, setDepartments] = useState<string[]>([]);
  const { register, handleSubmit, watch, formState: { errors } } = useForm<ReportFormData>();

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const response = await apiClient.get('/api/departments');
      setDepartments(response.data);
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
  };

  const onSubmit = async (data: ReportFormData) => {
    try {
      setLoading(true);
      setError('');

      // Fetch attendance records based on filters
      const params = new URLSearchParams();
      
      if (data.dateRange.startDate) {
        const startDate = typeof data.dateRange.startDate === 'string' 
          ? new Date(data.dateRange.startDate) 
          : data.dateRange.startDate;
        params.append('startDate', startDate.toISOString());
      }
      
      if (data.dateRange.endDate) {
        const endDate = typeof data.dateRange.endDate === 'string'
          ? new Date(data.dateRange.endDate)
          : data.dateRange.endDate;
        params.append('endDate', endDate.toISOString());
      }
      
      if (data.department) {
        params.append('department', data.department);
      }

      const response = await apiClient.get(`/api/attendance/export?${params}`);
      const records = response.data;

      // Generate report based on type
      const options = {
        title: data.title || 'Attendance Report',
        startDate: data.dateRange.startDate 
          ? (typeof data.dateRange.startDate === 'string' 
             ? new Date(data.dateRange.startDate) 
             : data.dateRange.startDate)
          : undefined,
        endDate: data.dateRange.endDate
          ? (typeof data.dateRange.endDate === 'string'
             ? new Date(data.dateRange.endDate)
             : data.dateRange.endDate)
          : undefined,
        department: data.department,
      };

      if (data.reportType === 'pdf') {
        generatePDFReport(records, options);
      } else {
        generateExcelReport(records, options);
      }
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const watchReportType = watch('reportType');

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white shadow rounded-lg p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {error && (
            <div className="rounded-md bg-red-50 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <DocumentDownloadIcon className="h-5 w-5 text-red-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-red-800">{error}</p>
                </div>
              </div>
            </div>
          )}

          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700">
              Report Title
            </label>
            <input
              type="text"
              {...register('title')}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              placeholder="Attendance Report"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Report Type</label>
            <div className="mt-2 space-x-4">
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  {...register('reportType', { required: 'Please select a report type' })}
                  value="pdf"
                  className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300"
                />
                <span className="ml-2">PDF</span>
              </label>
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  {...register('reportType', { required: 'Please select a report type' })}
                  value="excel"
                  className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300"
                />
                <span className="ml-2">Excel</span>
              </label>
            </div>
            {errors.reportType && (
              <p className="mt-1 text-sm text-red-600">{errors.reportType.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">
                Start Date
              </label>
              <input
                type="date"
                {...register('dateRange.startDate')}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
            </div>

            <div>
              <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">
                End Date
              </label>
              <input
                type="date"
                {...register('dateRange.endDate')}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="department" className="block text-sm font-medium text-gray-700">
              Department
            </label>
            <select
              {...register('department')}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            >
              <option value="">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              {loading ? (
                'Generating Report...'
              ) : (
                <>
                  <DocumentDownloadIcon className="h-5 w-5 mr-2" />
                  Generate {watchReportType === 'pdf' ? 'PDF' : 'Excel'} Report
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}