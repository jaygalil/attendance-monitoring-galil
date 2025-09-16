import * as XLSX from 'xlsx';
import fs from 'fs';

async function previewExcel(filePath: string) {
  console.log('📊 Analyzing Excel file...');
  console.log(`📁 File: ${filePath}`);
  console.log('');

  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const workbook = XLSX.readFile(filePath);
  console.log(`📋 Sheets found: ${workbook.SheetNames.join(', ')}`);
  
  // Process first sheet
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(worksheet);

  console.log(`\n🔍 Analyzing Sheet: "${sheetName}"`);
  console.log(`📊 Total rows: ${data.length}`);

  if (data.length > 0) {
    const firstRow = data[0] as any;
    console.log('\n📋 Available columns:');
    console.log('='.repeat(50));
    Object.keys(firstRow).forEach((key, index) => {
      console.log(`${index + 1}. "${key}"`);
    });

    console.log('\n🔍 Sample data (first 3 rows):');
    console.log('='.repeat(50));
    data.slice(0, 3).forEach((row, index) => {
      console.log(`\nRow ${index + 1}:`);
      Object.entries(row as any).forEach(([key, value]) => {
        console.log(`  "${key}": "${value}"`);
      });
    });

    console.log('\n💡 Column mapping suggestions:');
    console.log('='.repeat(50));
    const columns = Object.keys(firstRow);
    
    // Try to identify name columns
    const nameColumns = columns.filter(col => 
      col.toLowerCase().includes('name') || 
      col.toLowerCase().includes('employee') ||
      col.toLowerCase().includes('full')
    );
    
    // Try to identify email columns
    const emailColumns = columns.filter(col => 
      col.toLowerCase().includes('email') || 
      col.toLowerCase().includes('mail')
    );
    
    // Try to identify position/job columns
    const positionColumns = columns.filter(col => 
      col.toLowerCase().includes('position') || 
      col.toLowerCase().includes('job') ||
      col.toLowerCase().includes('title') ||
      col.toLowerCase().includes('designation')
    );
    
    // Try to identify department columns
    const departmentColumns = columns.filter(col => 
      col.toLowerCase().includes('department') || 
      col.toLowerCase().includes('office') ||
      col.toLowerCase().includes('division') ||
      col.toLowerCase().includes('unit')
    );

    if (nameColumns.length > 0) {
      console.log(`👤 Possible NAME columns: ${nameColumns.map(c => `"${c}"`).join(', ')}`);
    }
    if (emailColumns.length > 0) {
      console.log(`📧 Possible EMAIL columns: ${emailColumns.map(c => `"${c}"`).join(', ')}`);
    }
    if (positionColumns.length > 0) {
      console.log(`💼 Possible POSITION columns: ${positionColumns.map(c => `"${c}"`).join(', ')}`);
    }
    if (departmentColumns.length > 0) {
      console.log(`🏢 Possible DEPARTMENT columns: ${departmentColumns.map(c => `"${c}"`).join(', ')}`);
    }

    if (nameColumns.length === 0 && emailColumns.length === 0) {
      console.log('⚠️  Could not automatically identify name or email columns.');
      console.log('   Please check the column names above and update the import script accordingly.');
    }
  }
}

// Run the preview
async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log('❌ Please provide the Excel file path as an argument');
    console.log('Usage: npx tsx scripts/preview-excel.ts "path/to/excel/file.xlsx"');
    process.exit(1);
  }
  
  const excelFilePath = args[0];
  
  try {
    await previewExcel(excelFilePath);
  } catch (error) {
    console.error('❌ Preview failed:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}
