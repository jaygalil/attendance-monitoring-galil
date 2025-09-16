import { format, parseISO, isValid } from 'date-fns';

export interface DateRange {
  startDate: Date | null;
  endDate: Date | null;
}

export function formatDateTime(date: Date | string | null): string {
  if (!date) return '-';
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return isValid(dateObj) ? format(dateObj, 'MMM d, yyyy h:mm a') : '-';
}

export function formatDuration(startDate: Date | string | null, endDate: Date | string | null): string {
  if (!startDate || !endDate) return '-';
  
  const start = typeof startDate === 'string' ? parseISO(startDate) : startDate;
  const end = typeof endDate === 'string' ? parseISO(endDate) : endDate;
  
  if (!isValid(start) || !isValid(end)) return '-';

  const diffInMinutes = Math.round((end.getTime() - start.getTime()) / (1000 * 60));
  const hours = Math.floor(diffInMinutes / 60);
  const minutes = diffInMinutes % 60;

  if (hours === 0) {
    return `${minutes}m`;
  }
  return `${hours}h ${minutes}m`;
}