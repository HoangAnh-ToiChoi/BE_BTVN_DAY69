import { AppError, ERRORS } from '../constants/errors.js';
import { prisma } from '../libs/prisma.js';
import { localToUtc } from '../utils/dateRange.js';
import type { CreateTaskInput, DueInput, UpdateTaskInput } from '../validations/task.validation.js';
import { projectService } from './project.service.js';
import { TASK_SELECT } from './taskShape.js';

export const MAX_DEPTH = 3;

// Đổi deadline giờ địa phương sang cột DB. undefined = không đổi, null = xóa deadline.
function dueFields(due: DueInput | undefined, tz: string) {
  if (due === undefined) return {};
  if (due === null) return { dueAt: null, hasTime: false };
  return { dueAt: localToUtc(due.date, due.time, tz), hasTime: Boolean(due.time) };
}

class TaskService {
  async create(userId: string, input: CreateTaskInput, tz: string) {
    const placement = input.parentId ? await this.#childPlacement(userId, input.parentId) : await this.#rootPlacement(userId, input.projectId!);

    return prisma.task.create({
      data: {
        title: input.title,
        description: input.description ?? null,
        priority: input.priority,
        ...dueFields(input.due, tz),
        ...placement,
        userId,
      },
      select: TASK_SELECT,
    });
  }

  async update(userId: string, id: string, input: UpdateTaskInput, tz: string) {
    await this.findOwned(userId, id);
    const { due, ...rest } = input;
    return prisma.task.update({ where: { id }, data: { ...rest, ...dueFields(due, tz) }, select: TASK_SELECT });
  }

  // Tick/bỏ tick chỉ đổi đúng task này; task cha và task con giữ nguyên trạng thái.
  async setCompleted(userId: string, id: string, isCompleted: boolean) {
    await this.findOwned(userId, id);
    return prisma.task.update({ where: { id }, data: { isCompleted, completedAt: isCompleted ? new Date() : null }, select: TASK_SELECT });
  }

  // Xóa task cha: DB cascade xóa con và cháu. Trả số task con đã bị xóa kèm.
  async remove(userId: string, id: string) {
    await this.findOwned(userId, id);
    const descendantCount = await prisma.task.count({ where: { OR: [{ parentId: id }, { parent: { parentId: id } }] } });
    await prisma.task.delete({ where: { id } });
    return { id, deletedSubtasks: descendantCount };
  }

  async findOwned(userId: string, id: string) {
    const task = await prisma.task.findFirst({ where: { id, userId }, select: { id: true, projectId: true, depth: true } });
    if (!task) throw new AppError(ERRORS.TASK_NOT_FOUND);
    return task;
  }

  async #rootPlacement(userId: string, projectId: string) {
    await projectService.findOwned(userId, projectId);
    return { projectId, depth: 1, parentId: null };
  }

  // Task con lấy project theo cha, không tin projectId client gửi; chặn quá 3 tầng.
  async #childPlacement(userId: string, parentId: string) {
    const parent = await this.findOwned(userId, parentId);
    if (parent.depth >= MAX_DEPTH) throw new AppError(ERRORS.TASK_DEPTH_EXCEEDED);
    return { projectId: parent.projectId, depth: parent.depth + 1, parentId };
  }
}

export const taskService = new TaskService();
