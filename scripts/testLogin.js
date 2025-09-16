const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testLogin(email, password) {
  try {
    console.log(`🔍 Testing login for: ${email}`);
    
    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        password: true,
        role: true,
        status: true
      }
    });

    if (!user) {
      console.log('❌ User not found');
      return false;
    }

    console.log(`✅ User found: ${user.name} (${user.role})`);
    console.log(`   Status: ${user.status}`);

    // Test password
    const isValidPassword = await bcrypt.compare(password, user.password);
    
    if (isValidPassword) {
      console.log('✅ Password is correct!');
      console.log(`   User can log in as: ${user.name}`);
      console.log(`   Role: ${user.role}`);
      return true;
    } else {
      console.log('❌ Password is incorrect');
      return false;
    }

  } catch (error) {
    console.error('❌ Error testing login:', error.message);
    return false;
  }
}

async function resetPassword(email, newPassword) {
  try {
    console.log(`🔧 Resetting password for: ${email}`);
    
    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    // Update user password
    const user = await prisma.user.update({
      where: { email },
      data: { password: hashedPassword },
      select: {
        name: true,
        email: true,
        role: true
      }
    });

    console.log(`✅ Password reset successful for ${user.name}`);
    return true;
    
  } catch (error) {
    if (error.code === 'P2025') {
      console.log('❌ User not found');
    } else {
      console.error('❌ Error resetting password:', error.message);
    }
    return false;
  }
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  
  if (command === 'test' && args[1] && args[2]) {
    await testLogin(args[1], args[2]);
  } else if (command === 'reset' && args[1] && args[2]) {
    await resetPassword(args[1], args[2]);
  } else {
    console.log('Usage:');
    console.log('  node testLogin.js test <email> <password>     - Test login credentials');
    console.log('  node testLogin.js reset <email> <password>    - Reset user password');
    console.log('');
    console.log('Examples:');
    console.log('  node testLogin.js test admin@company.com admin123');
    console.log('  node testLogin.js reset jaymar.recolizado@dict.gov.ph newpassword123');
  }
  
  await prisma.$disconnect();
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { testLogin, resetPassword };
