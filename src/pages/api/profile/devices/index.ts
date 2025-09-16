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

  // GET devices
  if (req.method === 'GET') {
    try {
      const devices = await prisma.device.findMany({
        where: {
          user: { email: session.user?.email || '' },
        },
        orderBy: {
          lastUsed: 'desc',
        },
      });

      // Add isCurrentDevice flag
      const currentDeviceFingerprint = req.headers['x-device-fingerprint'] as string;
      const devicesWithFlag = devices.map((device: any) => ({
        ...device,
        isCurrentDevice: device.fingerprint === currentDeviceFingerprint,
      }));

      return res.status(200).json(devicesWithFlag);
    } catch (error) {
      console.error('Fetch devices error:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  // REGISTER device
  if (req.method === 'POST') {
    try {
      const { userAgent, platform, language, screenResolution, fingerprint } = req.body;

      const user = await prisma.user.findUnique({
        where: { email: session.user?.email || '' },
        include: {
          devices: true,
        },
      });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Check if device is already registered
      const existingDevice = await prisma.device.findFirst({
        where: {
          userId: user.id,
          fingerprint,
        },
      });

      if (existingDevice) {
        // Update last used timestamp
        await prisma.device.update({
          where: { id: existingDevice.id },
          data: { lastUsed: new Date() },
        });

        return res.status(200).json(existingDevice);
      }

      // Create new device
      const device = await prisma.device.create({
        data: {
          userId: user.id,
          name: `${platform} - ${new Date().toLocaleDateString()}`,
          fingerprint,
          userAgent,
          lastUsed: new Date(),
        },
      });

      return res.status(201).json(device);
    } catch (error) {
      console.error('Register device error:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}