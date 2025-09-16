# User Management System

This document outlines the user management capabilities of the attendance monitoring system, including safe ways to explore and manage user accounts without exposing sensitive information.

## 🔒 Security Features

- **No Password Exposure**: All queries exclude password fields
- **Secure Password Storage**: Passwords are hashed using bcrypt
- **Role-based Access**: Different user roles for appropriate access levels
- **Input Validation**: Comprehensive validation for all user inputs

## 📊 Database Schema

### User Table Structure
```sql
CREATE TABLE User (
    id VARCHAR(191) PRIMARY KEY,
    email VARCHAR(191) UNIQUE NOT NULL,
    password VARCHAR(191) NOT NULL,        -- ❗ Always excluded from queries
    name VARCHAR(191) NOT NULL,
    position VARCHAR(191) NOT NULL,
    department VARCHAR(191) NOT NULL,
    role VARCHAR(191) NOT NULL DEFAULT 'USER',
    createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updatedAt DATETIME(3) NOT NULL
);
```

### User Roles
- `USER`: Regular employee with basic access
- `MANAGER`: Department-level management permissions  
- `DEPARTMENT_ADMIN`: Administrative access within department
- `SUPER_ADMIN`: Full system administrative access

## 🛠️ Available Tools

### 1. Web Admin Interface

Access the user management interface at: `/admin/users`

**Features:**
- ✅ List all users (without passwords)
- ✅ Search and filter users
- ✅ Create new users
- ✅ Update user information and roles
- ✅ Delete users (with confirmation)
- ✅ Pagination for large datasets

### 2. API Endpoints

#### GET `/api/admin/users`
List users with filtering and pagination
```typescript
// Query parameters
{
  page?: number,
  limit?: number,
  department?: string,
  role?: string,
  search?: string
}

// Response
{
  users: SafeUser[],
  pagination: {
    page: number,
    limit: number,
    total: number,
    pages: number
  }
}
```

#### POST `/api/admin/users`
Create a new user
```typescript
{
  name: string,
  email: string,
  password: string,
  position: string,
  department: string,
  role?: string
}
```

#### PUT `/api/admin/users`
Update user information
```typescript
{
  id: string,
  name?: string,
  position?: string,
  department?: string,
  role?: string
}
```

#### DELETE `/api/admin/users?id=<userId>`
Delete a user account

### 3. Command Line Tools

#### Database Seeding
Populate the database with sample users for testing:

```bash
# Seed with sample data
node scripts/seedUsers.js

# Force recreate (clears existing data)
node scripts/seedUsers.js --force

# Clear database only
node scripts/seedUsers.js --clear
```

**Sample Test Accounts Created:**
- Admin: `admin@company.com` / `admin123`
- HR Manager: `hr.manager@company.com` / `hr123`
- IT Manager: `it.manager@company.com` / `it123`
- Test User: `test@company.com` / `test123`

#### CLI User Management
Interactive command-line tool for user management:

```bash
# Show help
node scripts/userCli.js help

# List all users
node scripts/userCli.js list

# Filter users
node scripts/userCli.js list --department=IT --role=USER --limit=20

# Search users
node scripts/userCli.js search "john"

# Get user statistics
node scripts/userCli.js stats

# Create new user (interactive)
node scripts/userCli.js create

# Update user role
node scripts/userCli.js role john@company.com MANAGER

# Seed database
node scripts/userCli.js seed
```

## 📋 Common Tasks

### Exploring Existing Users
```bash
# See all users in the system
node scripts/userCli.js list

# Get overview statistics
node scripts/userCli.js stats

# Find specific users
node scripts/userCli.js search "manager"
```

### User Account Management
```bash
# Create test accounts
node scripts/userCli.js seed

# Promote a user to manager
node scripts/userCli.js role user@company.com MANAGER

# Create a new admin account
node scripts/userCli.js create
# Follow prompts and set role to SUPER_ADMIN
```

### Database Queries (Safe)
All query utilities in `src/lib/utils/userQueries.ts` exclude passwords:

```typescript
import { fetchUsersWithoutPasswords, getUserStats } from '@/lib/utils/userQueries';

// Get users safely
const result = await fetchUsersWithoutPasswords({
  department: 'IT',
  role: 'USER',
  page: 1,
  limit: 10
});

// Get statistics
const stats = await getUserStats();
```

## 🚨 Security Best Practices

### ❌ Never Do This
```typescript
// DON'T: Query users with passwords
const users = await prisma.user.findMany(); // Includes passwords!

// DON'T: Log sensitive data
console.log(user.password); // Security risk!
```

### ✅ Always Do This
```typescript
// DO: Use safe queries
const users = await fetchUsersWithoutPasswords();

// DO: Exclude passwords explicitly
const user = await prisma.user.findUnique({
  where: { id },
  select: {
    id: true,
    name: true,
    email: true,
    // password: false (excluded by not including)
  }
});
```

## 🔧 Troubleshooting

### Database Connection Issues
```bash
# Check if database exists
node scripts/userCli.js stats

# Initialize with sample data
node scripts/seedUsers.js
```

### No Users Found
```bash
# Seed the database
node scripts/seedUsers.js

# Verify users were created
node scripts/userCli.js list
```

### Permission Issues
- Ensure you have database access permissions
- Check that Prisma client is properly configured
- Verify environment variables are set

## 📚 File Structure

```
src/
├── pages/api/admin/
│   └── users.ts              # User management API
├── components/admin/
│   └── UserManagement.tsx    # Admin interface component  
├── pages/admin/
│   └── users.tsx            # Admin page
├── lib/utils/
│   ├── userQueries.ts       # Safe database queries
│   └── auth.ts              # Password hashing utilities
scripts/
├── seedUsers.js             # Database seeding
└── userCli.js              # Command line tools
```

## ⚠️ Important Notes

1. **Production Usage**: Change all default passwords before deploying to production
2. **Access Control**: Implement proper authentication/authorization for admin endpoints
3. **Data Privacy**: Never log or expose user passwords
4. **Backup**: Always backup your database before making bulk changes
5. **Testing**: Use the provided test accounts for development and testing

This user management system provides secure, comprehensive tools for exploring and managing user accounts while maintaining security best practices.
