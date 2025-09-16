import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { utils, writeFile } from 'xlsx';
import { format } from 'date-fns';
import { formatDateTime, formatDuration } from './date';

interface AttendanceRecord {
  id: string;
  user: {
    name: string;
    department: string;
  };
  timeIn: string;
  timeOut: string | null;
  location?: {
    name: string;
  };
  locationName?: string;
}

interface ReportOptions {
  title: string;
  startDate?: Date;
  endDate?: Date;
  department?: string;
}

export function generatePDFReport(records: AttendanceRecord[], options: ReportOptions): void {
  if (!records || records.length === 0) {
    throw new Error('No records found for the selected criteria');
  }
  
  try {
    const doc = new jsPDF();
  
  // Add title and metadata
  doc.setFontSize(16);
  doc.text(options.title, 14, 15);
  
  doc.setFontSize(10);
  let yPos = 25;
  
  if (options.startDate && options.endDate) {
    doc.text(`Period: ${format(options.startDate, 'MMM d, yyyy')} - ${format(options.endDate, 'MMM d, yyyy')}`, 14, yPos);
    yPos += 5;
  }
  
  if (options.department) {
    doc.text(`Department: ${options.department}`, 14, yPos);
    yPos += 5;
  }
  
  doc.text(`Generated on: ${format(new Date(), 'MMM d, yyyy h:mm a')}`, 14, yPos);

  // Create table
  (doc as any).autoTable({
    startY: yPos + 10,
    head: [['Employee', 'Department', 'Clock In', 'Clock Out', 'Duration', 'Location']],
    body: records.map(record => [
      record.user.name,
      record.user.department,
      formatDateTime(record.timeIn),
      formatDateTime(record.timeOut),
      formatDuration(record.timeIn, record.timeOut),
      record.locationName || record.location?.name || 'Unknown Location',
    ]),
    styles: { fontSize: 8 },
    headStyles: { fillColor: [63, 70, 229] },
  });

    // Add summary
    const totalHours = records.reduce((total, record) => {
      if (!record.timeIn || !record.timeOut) return total;
      const duration = new Date(record.timeOut).getTime() - new Date(record.timeIn).getTime();
      return total + duration;
    }, 0);

  const totalHoursFormatted = (totalHours / (1000 * 60 * 60)).toFixed(2);
  
  doc.text(`Total Hours: ${totalHoursFormatted}`, 14, (doc as any).lastAutoTable.finalY + 10);

    // Save the PDF
    const fileName = `attendance_report_${format(new Date(), 'yyyy-MM-dd_HHmm')}.pdf`;
    doc.save(fileName);
  } catch (error) {
    console.error('Error generating PDF report:', error);
    throw new Error('Failed to generate PDF report: ' + (error instanceof Error ? error.message : 'Unknown error'));
  }
}

export function generateExcelReport(records: AttendanceRecord[], options: ReportOptions): void {
  if (!records || records.length === 0) {
    throw new Error('No records found for the selected criteria');
  }
  
  try {
    // Create workbook and worksheet
    const wb = utils.book_new();
  
    // Prepare data for Excel
    const data = records.map(record => ({
      'Employee Name': record.user.name,
      'Department': record.user.department,
      'Clock In': formatDateTime(record.timeIn),
      'Clock Out': formatDateTime(record.timeOut),
      'Duration': formatDuration(record.timeIn, record.timeOut),
      'Location': record.locationName || record.location?.name || 'Unknown Location',
    }));

  // Create worksheet
  const ws = utils.json_to_sheet(data);

  // Add title and metadata
  utils.sheet_add_aoa(ws, [
    [options.title],
    options.startDate && options.endDate ? [`Period: ${format(options.startDate, 'MMM d, yyyy')} - ${format(options.endDate, 'MMM d, yyyy')}`] : [],
    options.department ? [`Department: ${options.department}`] : [],
    [`Generated on: ${format(new Date(), 'MMM d, yyyy h:mm a')}`],
    [], // Empty row before data
  ], { origin: 'A1' });

  // Adjust column widths
  const maxWidth = Object.keys(data[0] || {}).reduce((acc, key) => {
    acc[key] = Math.max(15, key.length);
    return acc;
  }, {} as { [key: string]: number });

  data.forEach(row => {
    Object.keys(row).forEach(key => {
      const value = String(row[key as keyof typeof row]);
      maxWidth[key] = Math.max(maxWidth[key], value.length);
    });
  });

  ws['!cols'] = Object.values(maxWidth).map(width => ({ width }));

  // Add worksheet to workbook
  utils.book_append_sheet(wb, ws, 'Attendance Report');

    // Save the file
    const fileName = `attendance_report_${format(new Date(), 'yyyy-MM-dd_HHmm')}.xlsx`;
    writeFile(wb, fileName);
  } catch (error) {
    console.error('Error generating Excel report:', error);
    throw new Error('Failed to generate Excel report: ' + (error instanceof Error ? error.message : 'Unknown error'));
  }
}
