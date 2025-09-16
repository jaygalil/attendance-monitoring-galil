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

  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'Invalid device ID' });
  }

  // DELETE device
  if (req.method === 'DELETE') {
    try {
      const user = await prisma.user.findUnique({
        where: { email: session.user?.email || '' },
      });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Check if device belongs to user
      const device = await prisma.device.findFirst({
        where: {
          id,
          userId: user.id,
        },
      });

      if (!device) {
        return res.status(404).json({ error: 'Device not found' });
      }

      // Delete device
      await prisma.device.delete({
        where: { id },
      });

      return res.status(204).end();
    } catch (error) {
      console.error('Delete device error:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}