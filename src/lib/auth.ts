import { NextApiRequest } from 'next';
import jwt from 'jsonwebtoken';
import prisma from './prisma';

interface JWTPayload {
  userId: string;
  email: string;
  iat: number;
  exp: number;
}

export async function getSessionFromRequest(req: NextApiRequest) {
  try {
    // Get token from Authorization header or cookie
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') 
      ? authHeader.substring(7)
      : req.cookies?.token;

    if (!token) {
      return null;
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || '') as JWTPayload;
    
    if (!decoded.userId) {
      return null;
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        department: true,
        position: true,
      },
    });

    if (!user || user.status !== 'ACTIVE') {
      return null;
    }

    // Return session object similar to NextAuth
    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        department: user.department,
        position: user.position,
      },
    };
  } catch (error) {
    console.error('Session verification error:', error);
    return null;
  }
}
