import { Router } from 'express';

import { prisma } from '../libs/prisma.js';
import { authRouter } from './auth.route.js';
import { projectRouter } from './project.route.js';
import { taskRouter } from './task.route.js';

export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/projects', projectRouter);
apiRouter.use('/tasks', taskRouter);

apiRouter.get('/health', async function health(_req, res) {
  await prisma.$queryRaw`SELECT 1`;
  res.success({ status: 'ok', db: 'up' });
});
