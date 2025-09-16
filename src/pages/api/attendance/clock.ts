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

  if (req.method === 'POST') {
    try {
      const { latitude, longitude, locationId, type } = req.body;

      if (!latitude || !longitude || !locationId || !type) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const user = await prisma.user.findUnique({
        where: { id: session.user?.id || '' },
        include: {
          attendance: {
            where: {
              timeOut: null,
            },
            orderBy: {
              timeIn: 'desc',
            },
            take: 1,
          },
        },
      });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      if (type === 'in') {
        // Check if user is already clocked in
        if (user.attendance.length > 0) {
          return res.status(400).json({ error: 'Already clocked in' });
        }

        // Create new attendance record
        const record = await prisma.attendanceRecord.create({
          data: {
            userId: user.id,
            locationId: locationId,
            timeIn: new Date(),
            coordinates: {
              lat: latitude,
              lng: longitude,
            },
            type: 'REGULAR',
            status: 'PENDING',
          },
        });

        return res.status(200).json(record);
      } else {
        // Check if user has an open attendance record
        if (user.attendance.length === 0) {
          return res.status(400).json({ error: 'No active clock-in found' });
        }

        // Update existing record with clock out
        const record = await prisma.attendanceRecord.update({
          where: {
            id: user.attendance[0].id,
          },
          data: {
            timeOut: new Date(),
          },
        });

        return res.status(200).json(record);
      }
    } catch (error) {
      console.error('Clock in/out error:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  } else if (req.method === 'GET') {
    try {
      const user = await prisma.user.findUnique({
        where: { id: session.user?.id || '' },
        include: {
          attendance: {
            where: {
              timeOut: null,
            },
            orderBy: {
              timeIn: 'desc',
            },
            take: 1,
          },
        },
      });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      return res.status(200).json(user.attendance[0] || null);
    } catch (error) {
      console.error('Fetch attendance error:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
