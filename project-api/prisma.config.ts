import 'dotenv/config';
import { defineConfig } from 'prisma/config';

import { databaseUrl } from './src/configs/db.js';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: databaseUrl(),
  },
});
