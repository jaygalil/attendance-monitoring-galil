const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const sampleUsers = [
  {
    name: 'Admin User',
    email: 'admin@company.com',
    password: 'admin123',
    position: 'System Administrator',
    department: 'IT',
    role: 'SUPER_ADMIN',
    status: 'ACTIVE'
  },
  {
    name: 'HR Manager',
    email: 'hr.manager@company.com',
    password: 'hr123',
    position: 'HR Manager',
    department: 'Human Resources',
    role: 'DEPARTMENT_ADMIN',
    status: 'ACTIVE'
  },
  {
    name: 'IT Manager',
    email: 'it.manager@company.com',
    password: 'it123',
    position: 'IT Manager',
    department: 'IT',
    role: 'MANAGER',
    status: 'ACTIVE'
  },
  {
    name: 'John Doe',
    email: 'john.doe@company.com',
    password: 'john123',
    position: 'Software Developer',
    department: 'IT',
    role: 'EMPLOYEE',
    status: 'ACTIVE'
  },
  {
    name: 'Jane Smith',
    email: 'jane.smith@company.com',
    password: 'jane123',
    position: 'Frontend Developer',
    department: 'IT',
    role: 'EMPLOYEE',
    status: 'ACTIVE'
  },
  {
    name: 'Mike Wilson',
    email: 'mike.wilson@company.com',
    password: 'mike123',
    position: 'DevOps Engineer',
    department: 'IT',
    role: 'EMPLOYEE',
    status: 'ACTIVE'
  },
  {
    name: 'Sarah Johnson',
    email: 'sarah.johnson@company.com',
    password: 'sarah123',
    position: 'HR Specialist',
    department: 'Human Resources',
    role: 'EMPLOYEE',
    status: 'ACTIVE'
  },
  {
    name: 'Robert Brown',
    email: 'robert.brown@company.com',
    password: 'robert123',
    position: 'Accountant',
    department: 'Finance',
    role: 'EMPLOYEE',
    status: 'ACTIVE'
  },
  {
    name: 'Emily Davis',
    email: 'emily.davis@company.com',
    password: 'emily123',
    position: 'Marketing Specialist',
    department: 'Marketing',
    role: 'EMPLOYEE',
    status: 'ACTIVE'
  },
  {
    name: 'David Lee',
    email: 'david.lee@company.com',
    password: 'david123',
    position: 'Sales Representative',
    department: 'Sales',
    role: 'EMPLOYEE',
    status: 'ACTIVE'
  },
  {
    name: 'Lisa Anderson',
    email: 'lisa.anderson@company.com',
    password: 'lisa123',
    position: 'Project Manager',
    department: 'Operations',
    role: 'MANAGER',
    status: 'ACTIVE'
  },
  {
    name: 'Test User',
    email: 'test@company.com',
    password: 'test123',
    position: 'Test Engineer',
    department: 'QA',
    role: 'EMPLOYEE',
    status: 'ACTIVE'
  }
];

const sampleLocations = [
  {
    name: 'Main Office',
    address: 'DICT Main Office, Quezon City, Philippines',
    boundary: {
      type: 'Polygon',
      coordinates: [[
        [120.9832, 14.5985],
        [120.9852, 14.5985],
        [120.9852, 14.6005],
        [120.9832, 14.6005],
        [120.9832, 14.5985]
      ]]
    },
    radius: 100.0
  },
  {
    name: 'Branch Office',
    address: 'DICT Branch Office, Manila, Philippines', 
    boundary: {
      type: 'Polygon',
      coordinates: [[
        [121.0213, 14.6081],
        [121.0233, 14.6081],
        [121.0233, 14.6101],
        [121.0213, 14.6101],
        [121.0213, 14.6081]
      ]]
    },
    radius: 50.0
  },
  {
    name: 'Remote Site A',
    address: 'Remote Work Location, Makati, Philippines',
    boundary: {
      type: 'Polygon',
      coordinates: [[
        [121.0841, 14.5754],
        [121.0861, 14.5754],
        [121.0861, 14.5774],
        [121.0841, 14.5774],
        [121.0841, 14.5754]
      ]]
    },
    radius: 75.0
  }
];

async function seedUsers() {
  console.log('🌱 Seeding users...');
  
  try {
    // Check if users already exist
    const existingUserCount = await prisma.user.count();
    if (existingUserCount > 0) {
      console.log(`⚠️  Database already contains ${existingUserCount} users. Skipping user seeding.`);
      console.log('   Use --force flag to recreate all users');
      return;
    }

    // Hash passwords and create users
    const usersWithHashedPasswords = await Promise.all(
      sampleUsers.map(async (user) => ({
        ...user,
        password: await bcrypt.hash(user.password, 10)
      }))
    );

    // Create users
    for (const userData of usersWithHashedPasswords) {
      await prisma.user.create({
        data: userData
      });
      console.log(`✅ Created user: ${userData.email} (${userData.role})`);
    }

    console.log(`\n🎉 Successfully created ${usersWithHashedPasswords.length} users!`);
    
  } catch (error) {
    console.error('❌ Error seeding users:', error);
  }
}

async function seedLocations() {
  console.log('🌱 Seeding locations...');
  
  try {
    // Check if locations already exist
    const existingLocationCount = await prisma.location.count();
    if (existingLocationCount > 0) {
      console.log(`⚠️  Database already contains ${existingLocationCount} locations. Skipping location seeding.`);
      return;
    }

    // Create locations
    for (const locationData of sampleLocations) {
      await prisma.location.create({
        data: locationData
      });
      console.log(`✅ Created location: ${locationData.name}`);
    }

    console.log(`\n🎉 Successfully created ${sampleLocations.length} locations!`);
    
  } catch (error) {
    console.error('❌ Error seeding locations:', error);
  }
}

async function clearDatabase() {
  console.log('🧹 Clearing existing data...');
  
  try {
    // Delete in order of dependencies
    await prisma.attendanceRecord.deleteMany({});
    await prisma.device.deleteMany({});
    await prisma.user.deleteMany({});
    await prisma.location.deleteMany({});
    
    console.log('✅ Database cleared successfully');
  } catch (error) {
    console.error('❌ Error clearing database:', error);
    throw error;
  }
}

async function main() {
  const args = process.argv.slice(2);
  const forceFlag = args.includes('--force');
  const clearFlag = args.includes('--clear');
  
  try {
    if (clearFlag || forceFlag) {
      await clearDatabase();
    }
    
    await seedUsers();
    await seedLocations();
    
    console.log('\n📋 Sample Login Credentials:');
    console.log('================================');
    console.log('Admin: admin@company.com / admin123 (SUPER_ADMIN)');
    console.log('HR Manager: hr.manager@company.com / hr123 (DEPARTMENT_ADMIN)');
    console.log('IT Manager: it.manager@company.com / it123 (MANAGER)');
    console.log('Test User: test@company.com / test123 (EMPLOYEE)');
    console.log('Regular User: john.doe@company.com / john123 (EMPLOYEE)');
    console.log('================================');
    console.log('\n⚠️  NOTE: These are test credentials. Please change them in production!');
    
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();

module.exports = {
  seedUsers,
  seedLocations,
  clearDatabase,
  sampleUsers: sampleUsers.map(user => ({ ...user, password: '[REDACTED]' }))
};
