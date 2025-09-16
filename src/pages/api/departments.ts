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
    // Get unique departments from users
    const departments = await prisma.user.findMany({
      select: {
        department: true,
      },
      distinct: ['department'],
      where: {
        department: {
          not: null,
        },
      },
    });

    return res.status(200).json(departments.map((d: any) => d.department));
  } catch (error) {
    console.error('Fetch departments error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}