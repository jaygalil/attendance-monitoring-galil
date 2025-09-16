import { PrismaClient } from '../src/generated/prisma';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Hash password function
  const hashPassword = async (password: string) => {
    return bcrypt.hash(password, 10);
  };

  // Create Users
  console.log('👤 Creating users...');

  const users = [
    {
      email: 'admin@company.com',
      name: 'System Administrator',
      position: 'System Administrator',
      department: 'IT',
      role: 'SUPER_ADMIN',
      status: 'ACTIVE',
      password: 'admin123'
    },
    {
      email: 'hr.admin@company.com',
      name: 'HR Department Admin',
      position: 'HR Manager',
      department: 'Human Resources',
      role: 'DEPARTMENT_ADMIN',
      status: 'ACTIVE',
      password: 'hradmin123'
    },
    {
      email: 'it.admin@company.com',
      name: 'IT Department Admin',
      position: 'IT Manager',
      department: 'IT',
      role: 'DEPARTMENT_ADMIN',
      status: 'ACTIVE',
      password: 'itadmin123'
    },
    {
      email: 'sales.manager@company.com',
      name: 'John Sales Manager',
      position: 'Sales Manager',
      department: 'Sales',
      role: 'MANAGER',
      status: 'ACTIVE',
      password: 'manager123'
    },
    {
      email: 'dev.manager@company.com',
      name: 'Jane Development Manager',
      position: 'Development Manager',
      department: 'Development',
      role: 'MANAGER',
      status: 'ACTIVE',
      password: 'devmanager123'
    },
    {
      email: 'john.doe@company.com',
      name: 'John Doe',
      position: 'Software Developer',
      department: 'Development',
      role: 'EMPLOYEE',
      status: 'ACTIVE',
      password: 'employee123'
    },
    {
      email: 'jane.smith@company.com',
      name: 'Jane Smith',
      position: 'Sales Representative',
      department: 'Sales',
      role: 'EMPLOYEE',
      status: 'ACTIVE',
      password: 'employee123'
    },
    {
      email: 'bob.wilson@company.com',
      name: 'Bob Wilson',
      position: 'HR Specialist',
      department: 'Human Resources',
      role: 'EMPLOYEE',
      status: 'ACTIVE',
      password: 'employee123'
    },
    {
      email: 'alice.brown@company.com',
      name: 'Alice Brown',
      position: 'Marketing Specialist',
      department: 'Marketing',
      role: 'EMPLOYEE',
      status: 'ACTIVE',
      password: 'employee123'
    },
    {
      email: 'mike.davis@company.com',
      name: 'Mike Davis',
      position: 'IT Support',
      department: 'IT',
      role: 'EMPLOYEE',
      status: 'ACTIVE',
      password: 'employee123'
    }
  ];

  for (const userData of users) {
    const hashedPassword = await hashPassword(userData.password);
    
    try {
      await prisma.user.upsert({
        where: { email: userData.email },
        update: {},
        create: {
          email: userData.email,
          password: hashedPassword,
          name: userData.name,
          position: userData.position,
          department: userData.department,
          role: userData.role,
          status: userData.status,
        },
      });
      console.log(`✅ Created user: ${userData.name} (${userData.email})`);
    } catch (error) {
      console.log(`❌ Error creating user ${userData.email}:`, error);
    }
  }

  // Create Locations
  console.log('\n📍 Creating locations...');

  const locations = [
    {
      name: 'Main Office',
      address: '123 Business District, Metro Manila, Philippines',
      boundary: {
        type: 'Polygon',
        coordinates: [[
          [121.0244, 14.5547], // Manila coordinates
          [121.0254, 14.5547],
          [121.0254, 14.5557],
          [121.0244, 14.5557],
          [121.0244, 14.5547]
        ]]
      },
      radius: 100.0
    },
    {
      name: 'Branch Office - Makati',
      address: '456 Ayala Avenue, Makati City, Philippines',
      boundary: {
        type: 'Polygon',
        coordinates: [[
          [121.0170, 14.5547], // Makati coordinates
          [121.0180, 14.5547],
          [121.0180, 14.5557],
          [121.0170, 14.5557],
          [121.0170, 14.5547]
        ]]
      },
      radius: 150.0
    },
    {
      name: 'Warehouse - Quezon City',
      address: '789 Commonwealth Avenue, Quezon City, Philippines',
      boundary: {
        type: 'Polygon',
        coordinates: [[
          [121.0500, 14.6507], // QC coordinates
          [121.0510, 14.6507],
          [121.0510, 14.6517],
          [121.0500, 14.6517],
          [121.0500, 14.6507]
        ]]
      },
      radius: 200.0
    },
    {
      name: 'Remote Work Zone - BGC',
      address: '321 BGC Central, Taguig City, Philippines',
      boundary: {
        type: 'Polygon',
        coordinates: [[
          [121.0520, 14.5507], // BGC coordinates
          [121.0530, 14.5507],
          [121.0530, 14.5517],
          [121.0520, 14.5517],
          [121.0520, 14.5507]
        ]]
      },
      radius: 120.0
    }
  ];

  for (const locationData of locations) {
    try {
      // Check if location already exists
      const existingLocation = await prisma.location.findFirst({
        where: { name: locationData.name }
      });
      
      if (existingLocation) {
        console.log(`⏭️  Location already exists: ${locationData.name}`);
        continue;
      }
      
      await prisma.location.create({
        data: {
          name: locationData.name,
          address: locationData.address,
          boundary: locationData.boundary,
          radius: locationData.radius,
        },
      });
      console.log(`✅ Created location: ${locationData.name}`);
    } catch (error) {
      console.log(`❌ Error creating location ${locationData.name}:`, error);
    }
  }

  console.log('\n🎉 Database seeding completed!');
  console.log('\n👤 Login Credentials:');
  console.log('Super Admin: admin@company.com / admin123');
  console.log('HR Admin: hr.admin@company.com / hradmin123');
  console.log('IT Admin: it.admin@company.com / itadmin123');
  console.log('Sales Manager: sales.manager@company.com / manager123');
  console.log('Dev Manager: dev.manager@company.com / devmanager123');
  console.log('Employees: Use employee123 for all employee accounts');
  console.log('\nEmployee accounts:');
  console.log('- john.doe@company.com / employee123');
  console.log('- jane.smith@company.com / employee123');
  console.log('- bob.wilson@company.com / employee123');
  console.log('- alice.brown@company.com / employee123');
  console.log('- mike.davis@company.com / employee123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });