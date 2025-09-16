import mysql from 'mysql2/promise';

const DB_CONFIG = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'attendance_monitoring'
};

async function migrateUsers() {
  try {
    console.log('🔄 Starting user migration from "users" to "user" table...');
    
    const connection = await mysql.createConnection(DB_CONFIG);
    
    // Get all users from the "users" table
    const [usersData] = await connection.execute(`
      SELECT id, email, password, name, position, department, role, status, created_at, updated_at 
      FROM users
    `);
    
    console.log(`📊 Found ${(usersData as any[]).length} users to migrate`);
    
    let migrated = 0;
    let duplicates = 0;
    let errors = 0;
    
    for (const userData of usersData as any[]) {
      try {
        // Check if user already exists in "user" table
        const [existingUser] = await connection.execute(
          'SELECT id FROM user WHERE email = ?',
          [userData.email]
        );
        
        if ((existingUser as any[]).length > 0) {
          console.log(`⏭️  User already exists in "user" table: ${userData.email}`);
          duplicates++;
          continue;
        }
        
        // Generate new UUID for the user table (Prisma format)
        const newId = require('crypto').randomUUID();
        
        // Insert into "user" table with proper Prisma format
        await connection.execute(`
          INSERT INTO user (id, email, password, name, position, department, role, status, createdAt, updatedAt)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(3), NOW(3))
        `, [
          newId,
          userData.email,
          userData.password,
          userData.name,
          userData.position,
          userData.department,
          userData.role || 'EMPLOYEE',
          userData.status || 'ACTIVE'
        ]);
        
        console.log(`✅ Migrated: ${userData.name} (${userData.email})`);
        migrated++;
        
      } catch (error) {
        console.log(`❌ Error migrating ${userData.email}:`, error);
        errors++;
      }
    }
    
    console.log('\n📊 Migration Summary:');
    console.log('='.repeat(50));
    console.log(`✅ Successfully migrated: ${migrated} users`);
    console.log(`🔄 Duplicates skipped: ${duplicates}`);
    console.log(`❌ Errors: ${errors}`);
    
    if (migrated > 0) {
      console.log('\n🎉 Migration completed successfully!');
      console.log('💡 You can now safely drop the "users" table if needed.');
      console.log('\n📝 To drop the old table, run:');
      console.log('   DROP TABLE users;');
    }
    
    // Show final counts
    const [userCount] = await connection.execute('SELECT COUNT(*) as count FROM user');
    const [usersCount] = await connection.execute('SELECT COUNT(*) as count FROM users');
    
    console.log(`\n📊 Final counts:`);
    console.log(`  "user" table: ${(userCount as any[])[0].count} records`);
    console.log(`  "users" table: ${(usersCount as any[])[0].count} records`);
    
    await connection.end();
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
  }
}

migrateUsers();
