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

  // Get user role
  const user = await prisma.user.findUnique({
    where: { email: session.user?.email || '' },
  });

  if (!user || user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Not authorized' });
  }

  if (req.method === 'GET') {
    try {
      const locations = await prisma.location.findMany();
      return res.status(200).json(locations);
    } catch (error) {
      console.error('Fetch locations error:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  if (req.method === 'POST') {
    try {
      const { name, latitude, longitude, radius } = req.body;

      if (!name || !latitude || !longitude || !radius) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const location = await prisma.location.create({
        data: {
          name,
          latitude,
          longitude,
          radius,
        },
      });

      return res.status(201).json(location);
    } catch (error) {
      console.error('Create location error:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}