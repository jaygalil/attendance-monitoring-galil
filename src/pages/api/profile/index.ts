import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '@/lib/prisma';
import { getSession } from 'next-auth/react';
import bcrypt from 'bcryptjs';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const session = await getSession({ req });

  if (!session) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  // GET profile
  if (req.method === 'GET') {
    try {
      const user = await prisma.user.findUnique({
        where: { email: session.user?.email || '' },
        select: {
          name: true,
          email: true,
          position: true,
          department: true,
        },
      });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      return res.status(200).json(user);
    } catch (error) {
      console.error('Fetch profile error:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  // UPDATE profile
  if (req.method === 'PUT') {
    try {
      const { name, email, currentPassword, newPassword, position, department } = req.body;

      const user = await prisma.user.findUnique({
        where: { email: session.user?.email || '' },
      });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // If changing password, verify current password
      if (newPassword) {
        if (!currentPassword) {
          return res.status(400).json({ error: 'Current password is required' });
        }

        const isValidPassword = await bcrypt.compare(currentPassword, user.password);
        if (!isValidPassword) {
          return res.status(400).json({ error: 'Current password is incorrect' });
        }
      }

      // Update user data
      const updateData: any = {
        name,
        position,
        department,
      };

      // Only update password if provided
      if (newPassword) {
        updateData.password = await bcrypt.hash(newPassword, 10);
      }

      // Update user
      await prisma.user.update({
        where: { id: user.id },
        data: updateData,
      });

      return res.status(200).json({ message: 'Profile updated successfully' });
    } catch (error) {
      console.error('Update profile error:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}