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

  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'Invalid location ID' });
  }

  try {
    const location = await prisma.location.findUnique({
      where: { id },
    });

    if (!location) {
      return res.status(404).json({ error: 'Location not found' });
    }

    if (req.method === 'PUT') {
      const { name, latitude, longitude, radius } = req.body;

      if (!name || !latitude || !longitude || !radius) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const updatedLocation = await prisma.location.update({
        where: { id },
        data: {
          name,
          latitude,
          longitude,
          radius,
        },
      });

      return res.status(200).json(updatedLocation);
    }

    if (req.method === 'DELETE') {
      await prisma.location.delete({
        where: { id },
      });

      return res.status(204).send(null);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Location operation error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}