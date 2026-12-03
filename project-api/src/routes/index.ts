import { Router } from 'express';

import { prisma } from '../libs/prisma.js';

export const apiRouter = Router();

apiRouter.get('/health', async function health(_req, res) {
  await prisma.$queryRaw`SELECT 1`;
  res.success({ status: 'ok', db: 'up' });
});
