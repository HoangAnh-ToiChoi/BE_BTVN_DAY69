import { z } from 'zod';

export const listUsersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  q: z.string().trim().max(100).optional(),
});

export const lockUserSchema = z.object({ isLocked: z.boolean() });

export type ListUsersInput = z.infer<typeof listUsersSchema>;
export type LockUserInput = z.infer<typeof lockUserSchema>;
