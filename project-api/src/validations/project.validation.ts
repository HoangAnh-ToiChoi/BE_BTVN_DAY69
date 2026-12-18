import { z } from 'zod';

export const idParam = z.object({ id: z.string().trim().min(1).max(40) });

const name = z.string().trim().min(1, 'Tên project không được trống').max(100);
const color = z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, 'Màu phải dạng #RRGGBB').transform((value) => value.toLowerCase());

export const createProjectSchema = z.object({ name, color });
export const updateProjectSchema = z
  .object({ name: name.optional(), color: color.optional() })
  .refine((data) => data.name !== undefined || data.color !== undefined, 'Cần ít nhất name hoặc color');

export type IdParam = z.infer<typeof idParam>;
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
