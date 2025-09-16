import mysql from 'mysql2/promise';

const DB_CONFIG = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'attendance_monitoring'
};

async function checkDatabase() {
  try {
    console.log('🔍 Checking database structure...');
    
    const connection = await mysql.createConnection(DB_CONFIG);
    
    // Show all tables
    const [tables] = await connection.execute('SHOW TABLES');
    console.log('\n📋 Tables in database:');
    console.log('='.repeat(40));
    (tables as any[]).forEach((table, index) => {
      const tableName = Object.values(table)[0];
      console.log(`${index + 1}. ${tableName}`);
    });
    
    // Check structure of each table
    for (const table of tables as any[]) {
      const tableName = Object.values(table)[0] as string;
      console.log(`\n🏗️  Structure of table "${tableName}":`);
      console.log('-'.repeat(40));
      
      const [columns] = await connection.execute(`DESCRIBE ${tableName}`);
      (columns as any[]).forEach((col) => {
        console.log(`  ${col.Field} (${col.Type}) ${col.Null === 'NO' ? 'NOT NULL' : 'NULL'} ${col.Key ? col.Key : ''}`);
      });
      
      // Count records
      const [count] = await connection.execute(`SELECT COUNT(*) as count FROM ${tableName}`);
      const recordCount = (count as any[])[0].count;
      console.log(`  📊 Records: ${recordCount}`);
    }
    
    await connection.end();
    
  } catch (error) {
    console.error('❌ Error checking database:', error);
  }
}

checkDatabase();
