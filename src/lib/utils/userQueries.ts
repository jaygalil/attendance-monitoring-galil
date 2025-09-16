import prisma from '@/lib/prisma';

export interface UserFilters {
  search?: string;
  department?: string;
  role?: string;
  page?: number;
  limit?: number;
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  position: string;
  department: string;
  role: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Safely fetch users without passwords
 */
export async function fetchUsersWithoutPasswords(filters: UserFilters = {}) {
  const { 
    search, 
    department, 
    role, 
    page = 1, 
    limit = 10 
  } = filters;

  // Build where clause
  const whereClause: any = {};
  
  if (department) {
    whereClause.department = department;
  }
  
  if (role) {
    whereClause.role = role;
  }
  
  if (search) {
    whereClause.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { position: { contains: search, mode: 'insensitive' } }
    ];
  }

  // Execute queries
  const [users, totalCount] = await Promise.all([
    prisma.user.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        email: true,
        position: true,
        department: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        // Explicitly exclude password
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: {
        createdAt: 'desc'
      }
    }),
    prisma.user.count({ where: whereClause })
  ]);

  return {
    users: users as SafeUser[],
    pagination: {
      page,
      limit,
      total: totalCount,
      pages: Math.ceil(totalCount / limit)
    }
  };
}

/**
 * Get user statistics by department
 */
export async function getUserStatsByDepartment() {
  const stats = await prisma.user.groupBy({
    by: ['department'],
    _count: {
      id: true
    },
    orderBy: {
      department: 'asc'
    }
  });

  return stats.map(stat => ({
    department: stat.department,
    count: stat._count.id
  }));
}

/**
 * Get user statistics by role
 */
export async function getUserStatsByRole() {
  const stats = await prisma.user.groupBy({
    by: ['role'],
    _count: {
      id: true
    },
    orderBy: {
      role: 'asc'
    }
  });

  return stats.map(stat => ({
    role: stat.role,
    count: stat._count.id
  }));
}

/**
 * Get recent user registrations
 */
export async function getRecentUsers(days: number = 7) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  return await prisma.user.findMany({
    where: {
      createdAt: {
        gte: cutoffDate
      }
    },
    select: {
      id: true,
      name: true,
      email: true,
      position: true,
      department: true,
      role: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
}

/**
 * Get user attendance summary
 */
export async function getUserAttendanceSummary(userId: string, startDate?: Date, endDate?: Date) {
  const whereClause: any = {
    userId: userId
  };

  if (startDate && endDate) {
    whereClause.clockIn = {
      gte: startDate,
      lte: endDate
    };
  }

  const attendanceRecords = await prisma.attendanceRecord.findMany({
    where: whereClause,
    select: {
      id: true,
      clockIn: true,
      clockOut: true,
      locationName: true,
      createdAt: true
    },
    orderBy: {
      clockIn: 'desc'
    }
  });

  const totalDays = attendanceRecords.length;
  const completeDays = attendanceRecords.filter(record => record.clockOut).length;
  const incompleteDays = totalDays - completeDays;

  return {
    totalDays,
    completeDays,
    incompleteDays,
    records: attendanceRecords
  };
}

/**
 * Check if email exists (for validation)
 */
export async function emailExists(email: string, excludeUserId?: string) {
  const whereClause: any = { email };
  
  if (excludeUserId) {
    whereClause.id = { not: excludeUserId };
  }

  const user = await prisma.user.findFirst({
    where: whereClause,
    select: { id: true }
  });

  return !!user;
}

/**
 * Get unique departments from users
 */
export async function getUniqueDepartments() {
  const departments = await prisma.user.findMany({
    select: {
      department: true,
    },
    distinct: ['department'],
    where: {
      department: {
        not: null,
      },
    },
    orderBy: {
      department: 'asc'
    }
  });

  return departments.map(d => d.department).filter(Boolean);
}

/**
 * Get user by ID (without password)
 */
export async function getUserById(id: string): Promise<SafeUser | null> {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      position: true,
      department: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    }
  });

  return user as SafeUser | null;
}

/**
 * Get dashboard statistics
 */
export async function getDashboardStats() {
  const [
    totalUsers,
    usersByRole,
    usersByDepartment,
    recentUsers
  ] = await Promise.all([
    prisma.user.count(),
    getUserStatsByRole(),
    getUserStatsByDepartment(),
    getRecentUsers(30)
  ]);

  return {
    totalUsers,
    usersByRole,
    usersByDepartment,
    recentUsers: recentUsers.length
  };
}
