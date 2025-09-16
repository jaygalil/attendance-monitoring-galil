import path from 'path';
import fs from 'fs';
import readline from 'readline';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env') });

// Import the Excel importer
import { excelImporter } from '../src/lib/excel-import';

async function main() {
  try {
    // Get the Excel file path from command line arguments
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
      console.log('❌ Please provide the Excel file path as an argument');
      console.log('Usage: npx tsx scripts/import-employees.ts "path/to/excel/file.xlsx"');
      console.log('   or: npm run import-employees "path/to/excel/file.xlsx"');
      process.exit(1);
    }
    
    const excelFilePath = args[0];
    
    // Check if file exists
    if (!fs.existsSync(excelFilePath)) {
      console.log(`❌ File not found: ${excelFilePath}`);
      process.exit(1);
    }
    
    // Check file extension
    if (!excelFilePath.toLowerCase().endsWith('.xlsx') && !excelFilePath.toLowerCase().endsWith('.xls')) {
      console.log('❌ Please provide a valid Excel file (.xlsx or .xls)');
      process.exit(1);
    }
    
    console.log('🚀 Starting employee import process...');
    console.log(`📁 File: ${excelFilePath}`);
    console.log('🔑 Default password: 12345678!@#');
    console.log('');
    
    // First, preview the data
    console.log('👀 Previewing Excel data...');
    try {
      const preview = await excelImporter.previewExcelData(excelFilePath);
      console.log(`📊 Total rows: ${preview.totalRows}`);
      console.log(`📋 Columns found: ${preview.columns.join(', ')}`);
      console.log('');
      
      if (preview.preview.length > 0) {
        console.log('🔍 First few rows:');
        preview.preview.slice(0, 3).forEach((row, index) => {
          console.log(`Row ${index + 1}:`);
          Object.entries(row).forEach(([key, value]) => {
            console.log(`  ${key}: ${value}`);
          });
          console.log('');
        });
      }
    } catch (previewError: any) {
      console.log('⚠️  Could not preview data, proceeding with import...');
      console.log('Error:', previewError.message);
      console.log('');
    }
    
    // Ask for confirmation
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    
    const proceed = await new Promise<boolean>((resolve) => {
      rl.question('Do you want to proceed with the import? (y/N): ', (answer) => {
        rl.close();
        resolve(answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes');
      });
    });
    
    if (!proceed) {
      console.log('❌ Import cancelled');
      process.exit(0);
    }
    
    // Import employees
    console.log('🚀 Starting import...');
    const result = await excelImporter.importEmployees(excelFilePath);
    
    // Display results
    console.log('\n📊 Import Summary:');
    console.log('='.repeat(50));
    console.log(`✅ Successfully imported: ${result.imported} employees`);
    console.log(`❌ Failed imports: ${result.failed}`);
    console.log(`🔄 Duplicates skipped: ${result.duplicates}`);
    console.log(`📊 Total processed: ${result.imported + result.failed + result.duplicates}`);
    
    if (result.errors.length > 0) {
      console.log('\n❌ Errors encountered:');
      result.errors.forEach((error, index) => {
        console.log(`${index + 1}. ${error}`);
      });
    }
    
    if (result.success) {
      console.log('\n🎉 Import completed successfully!');
      console.log('🔑 All imported employees can login with password: 12345678!@#');
      console.log('💡 Tip: Users should change their passwords after first login');
      console.log('\n📝 Next steps:');
      console.log('1. Start the development server: npm run dev');
      console.log('2. Visit http://localhost:3000/auth/login');
      console.log('3. Test login with any imported employee email and password: 12345678!@#');
    } else {
      console.log('\n❌ Import failed or no employees were imported');
      process.exit(1);
    }
    
  } catch (error: any) {
    console.error('\n❌ Import process failed:', error);
    process.exit(1);
  }
}

// Run the import
if (require.main === module) {
  main();
}
