import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    switch (req.method) {
      case 'GET':
        return handleGetUsers(req, res);
      case 'POST':
        return handleCreateUser(req, res);
      case 'PUT':
        return handleUpdateUser(req, res);
      case 'DELETE':
        return handleDeleteUser(req, res);
      default:
        return res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('User management error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function handleGetUsers(req: NextApiRequest, res: NextApiResponse) {
  const { page = 1, limit = 10, department, role, search } = req.query;
  
  const whereClause: any = {};
  
  if (department) {
    whereClause.department = department;
  }
  
  if (role) {
    whereClause.role = role;
  }
  
  if (search) {
    whereClause.OR = [
      { name: { contains: search as string } },
      { email: { contains: search as string } },
      { position: { contains: search as string } }
    ];
  }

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
      updatedAt: true,
      // Explicitly exclude password
    },
    skip: (Number(page) - 1) * Number(limit),
    take: Number(limit),
    orderBy: {
      createdAt: 'desc'
    }
  });

  const totalCount = await prisma.user.count({ where: whereClause });

  return res.status(200).json({
    users,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total: totalCount,
      pages: Math.ceil(totalCount / Number(limit))
    }
  });
}

async function handleCreateUser(req: NextApiRequest, res: NextApiResponse) {
  const { name, email, password, position, department, role = 'USER' } = req.body;

  // Basic validation
  if (!name || !email || !password || !position || !department) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    return res.status(400).json({ error: 'Email already registered' });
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
      createdAt: true,
      updatedAt: true,
    }
  });

  return res.status(201).json({ user });
}

async function handleUpdateUser(req: NextApiRequest, res: NextApiResponse) {
  const { id, name, position, department, role } = req.body;

  if (!id) {
    return res.status(400).json({ error: 'User ID is required' });
  }

  const updateData: any = {};
  if (name) updateData.name = name;
  if (position) updateData.position = position;
  if (department) updateData.department = department;
  if (role) updateData.role = role;

  const user = await prisma.user.update({
    where: { id },
    data: updateData,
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

  return res.status(200).json({ user });
}

async function handleDeleteUser(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'User ID is required' });
  }

  await prisma.user.delete({
    where: { id }
  });

  return res.status(200).json({ message: 'User deleted successfully' });
}
