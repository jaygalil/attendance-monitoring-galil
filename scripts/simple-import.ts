import * as XLSX from 'xlsx';
import bcrypt from 'bcryptjs';
import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';

// Database configuration
const DB_CONFIG = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'attendance_monitoring'
};

const DEFAULT_PASSWORD = '12345678!@#';

async function createDatabase() {
  console.log('🔧 Setting up database...');
  
  const connection = await mysql.createConnection({
    host: DB_CONFIG.host,
    user: DB_CONFIG.user,
    password: DB_CONFIG.password
  });

  // Create database if it doesn't exist
  await connection.execute(`CREATE DATABASE IF NOT EXISTS ${DB_CONFIG.database}`);
  await connection.end();

  // Connect to the new database
  const dbConnection = await mysql.createConnection(DB_CONFIG);

  // Create users table
  const createUsersTable = `
    CREATE TABLE IF NOT EXISTS users (
      id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
      email VARCHAR(191) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      name VARCHAR(255) NOT NULL,
      position VARCHAR(255) NOT NULL,
      department VARCHAR(255) NOT NULL,
      role ENUM('SUPER_ADMIN', 'DEPARTMENT_ADMIN', 'MANAGER', 'EMPLOYEE') DEFAULT 'EMPLOYEE',
      status ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `;

  await dbConnection.execute(createUsersTable);
  console.log('✅ Database and tables created successfully');
  
  return dbConnection;
}

async function parseExcelFile(filePath: string) {
  console.log('📊 Reading Excel file...');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0]; // Use first sheet
  const worksheet = workbook.Sheets[sheetName];
  
  // Convert to array of arrays to handle merged headers
  const rawData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
  
  console.log(`📋 Sheet: ${sheetName}`);
  console.log(`📊 Found ${rawData.length} raw rows in Excel file`);
  
  // Find the header row (looking for the row with NAME, EMAIL, etc.)
  let headerRowIndex = -1;
  let headers: string[] = [];
  
  for (let i = 0; i < Math.min(5, rawData.length); i++) {
    const row = rawData[i] as any[];
    const hasName = row.some(cell => cell && cell.toString().toUpperCase().includes('NAME'));
    const hasEmail = row.some(cell => cell && cell.toString().toUpperCase().includes('EMAIL'));
    const hasPosition = row.some(cell => cell && cell.toString().toUpperCase().includes('POSITION'));
    
    if (hasName && (hasEmail || hasPosition)) {
      headerRowIndex = i;
      headers = row.map(cell => cell ? cell.toString().trim() : '');
      break;
    }
  }
  
  if (headerRowIndex === -1) {
    console.log('⚠️  Could not find header row. Trying first row as headers...');
    headers = (rawData[0] as any[]).map(cell => cell ? cell.toString().trim() : '');
    headerRowIndex = 0;
  }
  
  console.log(`📋 Headers found at row ${headerRowIndex + 1}:`);
  headers.forEach((header, index) => {
    if (header) console.log(`  ${index}: ${header}`);
  });
  
  // Convert data rows to objects with proper headers
  const data: any[] = [];
  for (let i = headerRowIndex + 1; i < rawData.length; i++) {
    const row = rawData[i] as any[];
    if (!row || row.every(cell => !cell)) continue; // Skip empty rows
    
    const rowObj: any = {};
    headers.forEach((header, index) => {
      if (header && row[index]) {
        rowObj[header] = row[index];
      }
    });
    
    // Only include rows with some data
    if (Object.keys(rowObj).length > 0) {
      data.push(rowObj);
    }
  }
  
  console.log(`📋 Processed ${data.length} data rows`);
  return data;
}

function normalizeEmployeeData(row: any) {
  // Handle the specific Excel format columns
  const surname = row['SURNAME'] || '';
  const firstName = row['FIRST NAME'] || '';
  const middleName = row['MIDDLE NAME'] || '';
  const fullName = row['NAME'] || '';
  
  // Construct full name
  let name = '';
  if (fullName && fullName !== 'NAME') {
    name = fullName;
  } else if (firstName && surname) {
    name = `${firstName} ${middleName ? middleName + ' ' : ''}${surname}`.trim();
  } else if (surname) {
    name = surname;
  }
  
  // Get other fields
  const email = row['EMAIL ADDRESS'] || row['Email Address'] || '';
  const position = row['POSITION'] || row['Position'] || '';
  const project = row['PROJECT'] || row['Project'] || '';
  
  // Generate email if not provided
  let finalEmail = email;
  if (!finalEmail && name) {
    finalEmail = name.toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .substring(0, 20) + '@dict.gov.ph';
  }
  
  // Use project as department if available
  const department = project || 'DICT Region 2';

  return {
    name: name.toString().trim(),
    email: finalEmail.toString().trim().toLowerCase(),
    position: position.toString().trim() || 'Employee',
    department: department.toString().trim(),
    role: 'EMPLOYEE',
    status: 'ACTIVE'
  };
}

async function importEmployees(filePath: string) {
  const connection = await createDatabase();
  const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);

  try {
    const rows = await parseExcelFile(filePath);
    let imported = 0;
    let duplicates = 0;
    let errors = 0;

    console.log('🚀 Starting import process...');

    for (let i = 0; i < rows.length; i++) {
      try {
        const employeeData = normalizeEmployeeData(rows[i]);

        // Validate required fields
        if (!employeeData.name || !employeeData.email) {
          console.log(`❌ Row ${i + 1}: Missing name or email`);
          errors++;
          continue;
        }

        // Check if employee already exists
        const [existingUsers] = await connection.execute(
          'SELECT id FROM users WHERE email = ?',
          [employeeData.email]
        );

        if ((existingUsers as any[]).length > 0) {
          console.log(`⏭️  Employee already exists: ${employeeData.email}`);
          duplicates++;
          continue;
        }

        // Insert employee
        await connection.execute(
          'INSERT INTO users (email, password, name, position, department, role, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [
            employeeData.email,
            hashedPassword,
            employeeData.name,
            employeeData.position,
            employeeData.department,
            employeeData.role,
            employeeData.status
          ]
        );

        console.log(`✅ Imported: ${employeeData.name} (${employeeData.email})`);
        imported++;

      } catch (error) {
        console.log(`❌ Row ${i + 1}: ${error}`);
        errors++;
      }
    }

    console.log('\n📊 Import Summary:');
    console.log('='.repeat(50));
    console.log(`✅ Successfully imported: ${imported} employees`);
    console.log(`🔄 Duplicates skipped: ${duplicates}`);
    console.log(`❌ Errors: ${errors}`);
    console.log(`📊 Total processed: ${imported + duplicates + errors}`);

    if (imported > 0) {
      console.log('\\n🎉 Import completed successfully!');
      console.log('🔑 All imported employees can login with password: 12345678!@#');
    }

  } finally {
    await connection.end();
  }
}

// Run the import
async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log('❌ Please provide the Excel file path as an argument');
    console.log('Usage: npx tsx scripts/simple-import.ts \"path/to/excel/file.xlsx\"');
    process.exit(1);
  }
  
  const excelFilePath = args[0];
  
  try {
    await importEmployees(excelFilePath);
  } catch (error) {
    console.error('❌ Import failed:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}
