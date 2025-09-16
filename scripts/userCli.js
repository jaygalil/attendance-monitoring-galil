#!/usr/bin/env node

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// ANSI color codes for better CLI output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function listUsers(options = {}) {
  try {
    const { department, role, limit = 50 } = options;
    
    const whereClause = {};
    if (department) whereClause.department = department;
    if (role) whereClause.role = role;

    const users = await prisma.user.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        email: true,
        position: true,
        department: true,
        role: true,
        createdAt: true,
      },
      take: parseInt(limit),
      orderBy: {
        createdAt: 'desc'
      }
    });

    log(`\n📋 Found ${users.length} users`, 'cyan');
    log('='.repeat(80), 'dim');

    users.forEach((user, index) => {
      log(`${index + 1}. ${user.name}`, 'bright');
      log(`   📧 ${user.email}`, 'dim');
      log(`   💼 ${user.position} - ${user.department}`, 'dim');
      log(`   🏷️  ${user.role}`, user.role === 'SUPER_ADMIN' ? 'red' : user.role === 'MANAGER' ? 'yellow' : 'green');
      log(`   📅 Created: ${user.createdAt.toLocaleDateString()}`, 'dim');
      log('');
    });

    log(`Total: ${users.length} users`, 'bright');
    
  } catch (error) {
    log(`❌ Error listing users: ${error.message}`, 'red');
  }
}

async function getUserStats() {
  try {
    const [totalUsers, usersByRole, usersByDepartment] = await Promise.all([
      prisma.user.count(),
      prisma.user.groupBy({
        by: ['role'],
        _count: { id: true }
      }),
      prisma.user.groupBy({
        by: ['department'],
        _count: { id: true }
      })
    ]);

    log('\n📊 User Statistics', 'cyan');
    log('='.repeat(40), 'dim');
    log(`Total Users: ${totalUsers}`, 'bright');

    log('\n🏷️  By Role:', 'yellow');
    usersByRole.forEach(stat => {
      log(`   ${stat.role}: ${stat._count.id}`, 'dim');
    });

    log('\n🏢 By Department:', 'yellow');
    usersByDepartment.forEach(stat => {
      log(`   ${stat.department}: ${stat._count.id}`, 'dim');
    });

  } catch (error) {
    log(`❌ Error getting stats: ${error.message}`, 'red');
  }
}

async function searchUsers(query) {
  try {
    const users = await prisma.user.findMany({
      where: {
        OR: [
          { name: { contains: query } },
          { email: { contains: query } },
          { position: { contains: query } },
          { department: { contains: query } }
        ]
      },
      select: {
        id: true,
        name: true,
        email: true,
        position: true,
        department: true,
        role: true,
      },
      take: 20
    });

    log(`\n🔍 Search results for "${query}" (${users.length} found)`, 'cyan');
    log('='.repeat(50), 'dim');

    users.forEach((user, index) => {
      log(`${index + 1}. ${user.name} (${user.email})`, 'bright');
      log(`   ${user.position} - ${user.department} [${user.role}]`, 'dim');
      log('');
    });

  } catch (error) {
    log(`❌ Error searching users: ${error.message}`, 'red');
  }
}

async function createUser(userData) {
  try {
    const { name, email, password, position, department, role = 'USER' } = userData;

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      log(`❌ Email ${email} already exists`, 'red');
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        position,
        department,
        role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        position: true,
        department: true,
        role: true,
      }
    });

    log(`✅ User created successfully!`, 'green');
    log(`   Name: ${user.name}`, 'dim');
    log(`   Email: ${user.email}`, 'dim');
    log(`   Role: ${user.role}`, 'dim');

  } catch (error) {
    log(`❌ Error creating user: ${error.message}`, 'red');
  }
}

async function updateUserRole(email, newRole) {
  try {
    const user = await prisma.user.update({
      where: { email },
      data: { role: newRole },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      }
    });

    log(`✅ User role updated successfully!`, 'green');
    log(`   ${user.name} (${user.email}) is now ${user.role}`, 'dim');

  } catch (error) {
    if (error.code === 'P2025') {
      log(`❌ User with email ${email} not found`, 'red');
    } else {
      log(`❌ Error updating user role: ${error.message}`, 'red');
    }
  }
}

function showHelp() {
  log('\n🔧 Attendance Monitoring - User CLI Tool', 'cyan');
  log('='.repeat(50), 'dim');
  log('\nCommands:', 'yellow');
  log('  list [--department=DEPT] [--role=ROLE] [--limit=N]  List users', 'dim');
  log('  stats                                              Show user statistics', 'dim');
  log('  search <query>                                     Search users', 'dim');
  log('  create                                             Create new user (interactive)', 'dim');
  log('  role <email> <newRole>                             Update user role', 'dim');
  log('  seed                                               Run seeding script', 'dim');
  log('  help                                               Show this help', 'dim');
  log('\nExamples:', 'yellow');
  log('  node userCli.js list --department=IT', 'dim');
  log('  node userCli.js search "john"', 'dim');
  log('  node userCli.js role john@company.com MANAGER', 'dim');
  log('');
}

function parseArgs(args) {
  const parsed = { command: args[0], params: [], options: {} };
  
  for (let i = 1; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--')) {
      const [key, value] = arg.substring(2).split('=');
      parsed.options[key] = value || true;
    } else {
      parsed.params.push(arg);
    }
  }
  
  return parsed;
}

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    showHelp();
    return;
  }

  const { command, params, options } = parseArgs(args);

  try {
    switch (command) {
      case 'list':
        await listUsers(options);
        break;
        
      case 'stats':
        await getUserStats();
        break;
        
      case 'search':
        if (!params[0]) {
          log('❌ Search query required', 'red');
          break;
        }
        await searchUsers(params[0]);
        break;
        
      case 'create':
        // Interactive user creation
        const readline = require('readline');
        const rl = readline.createInterface({
          input: process.stdin,
          output: process.stdout
        });
        
        const question = (prompt) => new Promise(resolve => rl.question(prompt, resolve));
        
        try {
          log('\n📝 Create New User', 'cyan');
          log('='.repeat(20), 'dim');
          
          const name = await question('Name: ');
          const email = await question('Email: ');
          const password = await question('Password: ');
          const position = await question('Position: ');
          const department = await question('Department: ');
          const role = await question('Role (USER/MANAGER/DEPARTMENT_ADMIN/SUPER_ADMIN) [USER]: ') || 'USER';
          
          await createUser({ name, email, password, position, department, role });
        } finally {
          rl.close();
        }
        break;
        
      case 'role':
        if (!params[0] || !params[1]) {
          log('❌ Email and new role required', 'red');
          log('Usage: node userCli.js role <email> <newRole>', 'dim');
          break;
        }
        await updateUserRole(params[0], params[1]);
        break;
        
      case 'seed':
        const { seedUsers, seedLocations } = require('./seedUsers.js');
        await seedUsers();
        await seedLocations();
        break;
        
      case 'help':
      default:
        showHelp();
        break;
    }
  } catch (error) {
    log(`❌ Command failed: ${error.message}`, 'red');
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = {
  listUsers,
  getUserStats,
  searchUsers,
  createUser,
  updateUserRole
};
