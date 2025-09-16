import prisma from '../src/lib/prisma';
import bcrypt from 'bcryptjs';

async function createTestData() {
  try {
    console.log('Creating test data...');

    // Create test user
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const testUser = await prisma.user.upsert({
      where: { email: 'admin@test.com' },
      update: {},
      create: {
        email: 'admin@test.com',
        password: hashedPassword,
        name: 'Test Admin',
        position: 'Administrator',
        department: 'IT',
        role: 'SUPER_ADMIN',
        status: 'ACTIVE',
      },
    });

    console.log('✅ Test user created:', testUser.email);

    // Create test location
    const testLocation = await prisma.location.upsert({
      where: { id: 'test-location-1' },
      update: {},
      create: {
        id: 'test-location-1',
        name: 'Main Office',
        address: '123 Main Street, City',
        boundary: {
          lat: 14.5995,
          lng: 120.9842
        },
        radius: 100,
      },
    });

    console.log('✅ Test location created:', testLocation.name);

    // Create employee user
    const employeeUser = await prisma.user.upsert({
      where: { email: 'employee@test.com' },
      update: {},
      create: {
        email: 'employee@test.com',
        password: hashedPassword,
        name: 'Test Employee',
        position: 'Developer',
        department: 'IT',
        role: 'EMPLOYEE',
        status: 'ACTIVE',
      },
    });

    console.log('✅ Test employee created:', employeeUser.email);

    console.log('\n🎉 Test data created successfully!');
    console.log('\nLogin credentials:');
    console.log('Admin: admin@test.com / password123');
    console.log('Employee: employee@test.com / password123');
    
  } catch (error) {
    console.error('❌ Error creating test data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestData();
