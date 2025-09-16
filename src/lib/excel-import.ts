import * as XLSX from 'xlsx';
import bcrypt from 'bcryptjs';
import prisma from './prisma';

export interface EmployeeImportRow {
  name?: string;
  email?: string;
  position?: string;
  department?: string;
  role?: string;
  status?: string;
  // Support various column name variations
  'Name'?: string;
  'Email'?: string;
  'Position'?: string;
  'Department'?: string;
  'Role'?: string;
  'Status'?: string;
  'EMPLOYEE NAME'?: string;
  'EMAIL ADDRESS'?: string;
  'JOB TITLE'?: string;
  'OFFICE/DEPARTMENT'?: string;
  'EMPLOYMENT STATUS'?: string;
  [key: string]: any;
}

export interface ImportResult {
  success: boolean;
  imported: number;
  failed: number;
  errors: string[];
  duplicates: number;
}

export class ExcelImporter {
  private readonly DEFAULT_PASSWORD = '12345678!@#';
  
  /**
   * Parse Excel file and return employee data
   */
  async parseExcelFile(filePath: string): Promise<EmployeeImportRow[]> {
    try {
      const workbook = XLSX.readFile(filePath);
      const sheetName = workbook.SheetNames[0]; // Use first sheet
      const worksheet = workbook.Sheets[sheetName];
      
      // Convert to JSON with header row
      const data = XLSX.utils.sheet_to_json(worksheet) as EmployeeImportRow[];
      
      console.log(`📊 Parsed ${data.length} rows from Excel file`);
      return data;
    } catch (error) {
      console.error('❌ Error parsing Excel file:', error);
      throw new Error(`Failed to parse Excel file: ${error}`);
    }
  }

  /**
   * Normalize employee data from different column name formats
   */
  private normalizeEmployeeData(row: EmployeeImportRow): {
    name: string;
    email: string;
    position: string;
    department: string;
    role: string;
    status: string;
  } {
    // Try different column name variations
    const name = row.name || row.Name || row['EMPLOYEE NAME'] || row['Full Name'] || '';
    const email = row.email || row.Email || row['EMAIL ADDRESS'] || row['Email Address'] || '';
    const position = row.position || row.Position || row['JOB TITLE'] || row['Job Title'] || row['Position Title'] || '';
    const department = row.department || row.Department || row['OFFICE/DEPARTMENT'] || row['Department'] || row['Office'] || '';
    const role = row.role || row.Role || 'EMPLOYEE'; // Default to EMPLOYEE role
    const status = row.status || row.Status || row['EMPLOYMENT STATUS'] || 'ACTIVE'; // Default to ACTIVE

    return {
      name: name.toString().trim(),
      email: email.toString().trim().toLowerCase(),
      position: position.toString().trim(),
      department: department.toString().trim(),
      role: this.normalizeRole(role.toString().trim()),
      status: this.normalizeStatus(status.toString().trim())
    };
  }

  /**
   * Normalize role values to match enum
   */
  private normalizeRole(role: string): string {
    const roleUpper = role.toUpperCase();
    
    if (roleUpper.includes('ADMIN') || roleUpper.includes('ADMINISTRATOR')) {
      if (roleUpper.includes('SUPER') || roleUpper.includes('SYSTEM')) {
        return 'SUPER_ADMIN';
      }
      return 'DEPARTMENT_ADMIN';
    }
    
    if (roleUpper.includes('MANAGER') || roleUpper.includes('SUPERVISOR')) {
      return 'MANAGER';
    }
    
    return 'EMPLOYEE'; // Default role
  }

  /**
   * Normalize status values to match enum
   */
  private normalizeStatus(status: string): string {
    const statusUpper = status.toUpperCase();
    
    if (statusUpper.includes('ACTIVE') || statusUpper.includes('EMPLOYED') || statusUpper === 'YES') {
      return 'ACTIVE';
    }
    
    if (statusUpper.includes('INACTIVE') || statusUpper.includes('TERMINATED') || statusUpper === 'NO') {
      return 'INACTIVE';
    }
    
    return 'ACTIVE'; // Default status
  }

  /**
   * Validate employee data
   */
  private validateEmployeeData(data: ReturnType<typeof this.normalizeEmployeeData>): string[] {
    const errors: string[] = [];

    if (!data.name || data.name.length < 2) {
      errors.push('Name is required and must be at least 2 characters');
    }

    if (!data.email || !this.isValidEmail(data.email)) {
      errors.push('Valid email address is required');
    }

    if (!data.position || data.position.length < 2) {
      errors.push('Position is required and must be at least 2 characters');
    }

    if (!data.department || data.department.length < 2) {
      errors.push('Department is required and must be at least 2 characters');
    }

    return errors;
  }

  /**
   * Simple email validation
   */
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Hash password
   */
  private async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  /**
   * Import employees to database
   */
  async importEmployees(filePath: string): Promise<ImportResult> {
    const result: ImportResult = {
      success: false,
      imported: 0,
      failed: 0,
      errors: [],
      duplicates: 0
    };

    try {
      console.log('🚀 Starting employee import process...');
      
      // Parse Excel file
      const rows = await this.parseExcelFile(filePath);
      
      if (rows.length === 0) {
        result.errors.push('No data found in Excel file');
        return result;
      }

      console.log(`📋 Processing ${rows.length} employee records...`);
      
      // Hash the default password once
      const hashedPassword = await this.hashPassword(this.DEFAULT_PASSWORD);
      
      for (let i = 0; i < rows.length; i++) {
        try {
          // Normalize data
          const employeeData = this.normalizeEmployeeData(rows[i]);
          
          // Validate data
          const validationErrors = this.validateEmployeeData(employeeData);
          if (validationErrors.length > 0) {
            result.failed++;
            result.errors.push(`Row ${i + 2}: ${validationErrors.join(', ')}`);
            continue;
          }

          // Check if employee already exists
          const existingEmployee = await prisma.user.findUnique({
            where: { email: employeeData.email }
          });

          if (existingEmployee) {
            result.duplicates++;
            console.log(`⏭️  Employee already exists: ${employeeData.email}`);
            continue;
          }

          // Create employee
          await prisma.user.create({
            data: {
              email: employeeData.email,
              password: hashedPassword,
              name: employeeData.name,
              position: employeeData.position,
              department: employeeData.department,
              role: employeeData.role as any,
              status: employeeData.status as any,
            }
          });

          result.imported++;
          console.log(`✅ Imported employee: ${employeeData.name} (${employeeData.email})`);

        } catch (error) {
          result.failed++;
          result.errors.push(`Row ${i + 2}: ${error}`);
          console.error(`❌ Error importing row ${i + 2}:`, error);
        }
      }

      result.success = result.imported > 0;
      
      console.log('\n🎉 Import process completed!');
      console.log(`✅ Successfully imported: ${result.imported} employees`);
      console.log(`❌ Failed to import: ${result.failed} rows`);
      console.log(`🔄 Duplicates skipped: ${result.duplicates} rows`);
      
      if (result.imported > 0) {
        console.log(`\n🔑 Default password for all imported employees: ${this.DEFAULT_PASSWORD}`);
      }

      return result;

    } catch (error) {
      result.success = false;
      result.errors.push(`Import failed: ${error}`);
      console.error('❌ Import process failed:', error);
      return result;
    }
  }

  /**
   * Preview Excel data without importing
   */
  async previewExcelData(filePath: string): Promise<{
    totalRows: number;
    preview: any[];
    columns: string[];
  }> {
    try {
      const rows = await this.parseExcelFile(filePath);
      
      return {
        totalRows: rows.length,
        preview: rows.slice(0, 5), // First 5 rows for preview
        columns: rows.length > 0 ? Object.keys(rows[0]) : []
      };
    } catch (error) {
      console.error('❌ Error previewing Excel data:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const excelImporter = new ExcelImporter();
