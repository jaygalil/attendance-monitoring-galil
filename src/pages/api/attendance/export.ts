import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '@/lib/prisma';
import { getSessionFromRequest } from '@/lib/auth';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const session = await getSessionFromRequest(req);

  if (!session) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const department = req.query.department as string;
    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;

    // Build where clause based on filters
    const where: any = {
      AND: [],
    };

    if (department) {
      where.user = { department };
    }

    if (startDate) {
      where.AND.push({ timeIn: { gte: startDate } });
    }

    if (endDate) {
      where.AND.push({ timeIn: { lte: endDate } });
    }

    // Get all matching records
    const records = await prisma.attendanceRecord.findMany({
      where,
      include: {
        user: {
          select: {
            name: true,
            department: true,
          },
        },
        location: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        timeIn: 'desc',
      },
    });

    return res.status(200).json(records);
  } catch (error) {
    console.error('Export attendance data error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}