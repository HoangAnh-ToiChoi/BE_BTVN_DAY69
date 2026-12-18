import bcrypt from 'bcrypt';

import { prisma } from '../src/libs/prisma.js';
import { signAccessToken } from '../src/utils/token.js';

export const PASSWORD = 'Password123';

let counter = 0;

type UserOptions = { role?: 'USER' | 'ADMIN'; isVerified?: boolean; isLocked?: boolean; email?: string };

// Tạo user thẳng trong DB và trả kèm access token để gọi API nhanh trong test.
export async function createUser(options: UserOptions = {}) {
  counter += 1;
  const user = await prisma.user.create({
    data: {
      email: options.email ?? `user${counter}-${Date.now()}@test.local`,
      name: `User ${counter}`,
      passwordHash: await bcrypt.hash(PASSWORD, 4),
      role: options.role ?? 'USER',
      isVerified: options.isVerified ?? true,
      isLocked: options.isLocked ?? false,
    },
  });
  const token = signAccessToken({ sub: user.id, role: user.role });

  return { user, token, auth: { Authorization: `Bearer ${token}` } };
}
