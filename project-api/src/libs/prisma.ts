import { PrismaMariaDb } from '@prisma/adapter-mariadb';

import { PrismaClient } from '../../generated/prisma/client.js';
import { dbConfig } from '../configs/db.js';

const adapter = new PrismaMariaDb({ ...dbConfig(), connectionLimit: 10 });

export const prisma = new PrismaClient({ adapter });
