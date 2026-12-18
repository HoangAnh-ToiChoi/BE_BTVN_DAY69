import cors from 'cors';
import express from 'express';

import { env } from './configs/env.js';
import { notFound, responseHelpers, timezone } from './middlewares/common.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { apiRouter } from './routes/index.js';

export function createApp() {
  const app = express();

  app.use(cors({ origin: env.corsOrigins, allowedHeaders: ['Content-Type', 'Authorization', 'X-Timezone'] }));
  app.use(express.json({ limit: '100kb' }));
  app.use(responseHelpers);
  app.use(timezone);

  app.use('/api', apiRouter);
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
