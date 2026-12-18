import { z } from 'zod';

const isRealDate = (value: string) => {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

// Deadline gửi theo giờ địa phương: { date: "2026-12-05", time?: "14:30" }; null để xóa deadline.
const due = z
  .object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Ngày phải dạng YYYY-MM-DD').refine(isRealDate, 'Ngày không tồn tại'),
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Giờ phải dạng HH:mm').optional(),
  })
  .nullable();

const title = z.string().trim().min(1, 'Tên task không được trống').max(255);
const description = z.string().trim().max(5000).nullable();
const priority = z.number().int().min(1, 'Priority từ 1 đến 4').max(4, 'Priority từ 1 đến 4');
const id = z.string().trim().min(1).max(40);

export const createTaskSchema = z
  .object({
    title,
    description: description.optional(),
    priority: priority.default(4),
    due: due.optional(),
    projectId: id.optional(),
    parentId: id.optional(),
  })
  .refine((data) => data.projectId || data.parentId, { message: 'Cần projectId hoặc parentId', path: ['projectId'] });

export const updateTaskSchema = z
  .object({ title: title.optional(), description: description.optional(), priority: priority.optional(), due: due.optional() })
  .refine((data) => Object.keys(data).length > 0, 'Không có gì để cập nhật');

export const completeTaskSchema = z.object({ isCompleted: z.boolean() });
export const searchSchema = z.object({ q: z.string().trim().min(1, 'Nhập từ khóa').max(100) });

export type DueInput = z.infer<typeof due>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type CompleteTaskInput = z.infer<typeof completeTaskSchema>;
export type SearchInput = z.infer<typeof searchSchema>;
