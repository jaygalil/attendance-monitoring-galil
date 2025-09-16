import mysql from 'mysql2/promise';
import readline from 'readline';

const DB_CONFIG = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'attendance_monitoring'
};

async function cleanupOldTable() {
  try {
    console.log('🧹 Cleanup: Remove old "users" table');
    console.log('⚠️  This will permanently delete the "users" table.');
    console.log('✅ All data has been migrated to the "user" table.');
    
    // Ask for confirmation
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    
    const proceed = await new Promise<boolean>((resolve) => {
      rl.question('\nDo you want to proceed and DROP the "users" table? (y/N): ', (answer) => {
        rl.close();
        resolve(answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes');
      });
    });
    
    if (!proceed) {
      console.log('❌ Cleanup cancelled. The "users" table will remain.');
      return;
    }
    
    console.log('🗑️  Dropping "users" table...');
    
    const connection = await mysql.createConnection(DB_CONFIG);
    
    // Drop the users table
    await connection.execute('DROP TABLE IF EXISTS users');
    
    console.log('✅ "users" table has been dropped successfully!');
    
    // Verify tables
    const [tables] = await connection.execute('SHOW TABLES');
    console.log('\n📋 Remaining tables:');
    (tables as any[]).forEach((table, index) => {
      const tableName = Object.values(table)[0];
      console.log(`${index + 1}. ${tableName}`);
    });
    
    await connection.end();
    
  } catch (error) {
    console.error('❌ Cleanup failed:', error);
  }
}

cleanupOldTable();
