import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '@/lib/prisma';
import { getSession } from 'next-auth/react';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const session = await getSession({ req });

  if (!session) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = (req.query.search as string) || '';
    const department = (req.query.department as string) || '';
    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : null;
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : null;

    // Build the where clause based on filters
    const where: any = {
      OR: [
        { user: { name: { contains: search, mode: 'insensitive' } } },
        { locationName: { contains: search, mode: 'insensitive' } },
      ],
      AND: [],
    };

    if (department) {
      where.user = { ...where.user, department };
    }

    if (startDate) {
      where.AND.push({ clockIn: { gte: startDate } });
    }

    if (endDate) {
      where.AND.push({ clockIn: { lte: endDate } });
    }

    // Get total count for pagination
    const total = await prisma.attendanceRecord.count({ where });

    // Get paginated records
    const records = await prisma.attendanceRecord.findMany({
      where,
      include: {
        user: {
          select: {
            name: true,
            department: true,
          },
        },
      },
      orderBy: {
        clockIn: 'desc',
      },
      skip: (page - 1) * limit,
      take: limit,
    });

    return res.status(200).json({
      records,
      total,
    });
  } catch (error) {
    console.error('Fetch attendance history error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}