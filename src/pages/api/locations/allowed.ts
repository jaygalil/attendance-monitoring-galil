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
    // Get all locations - any authenticated user can see them for attendance purposes
    const locations = await prisma.location.findMany({
      select: {
        id: true,
        name: true,
        address: true,
        radius: true,
        boundary: true,
      },
    });

    // Convert boundary JSON to latitude/longitude format if needed
    const formattedLocations = locations.map(location => ({
      id: location.id,
      name: location.name,
      address: location.address,
      radius: location.radius,
      // Extract coordinates from boundary JSON - assuming it contains lat/lng
      latitude: location.boundary && typeof location.boundary === 'object' 
        ? (location.boundary as any).lat || (location.boundary as any).latitude || 0
        : 0,
      longitude: location.boundary && typeof location.boundary === 'object'
        ? (location.boundary as any).lng || (location.boundary as any).longitude || 0  
        : 0,
    }));

    return res.status(200).json(formattedLocations);
  } catch (error) {
    console.error('Fetch allowed locations error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
