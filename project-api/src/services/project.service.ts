import { AppError, ERRORS } from '../constants/errors.js';
import { prisma } from '../libs/prisma.js';
import type { CreateProjectInput, UpdateProjectInput } from '../validations/project.validation.js';
import { buildTaskTree, TASK_SELECT } from './taskShape.js';

const PROJECT_SELECT = { id: true, name: true, color: true, createdAt: true } as const;

class ProjectService {
  // Kèm số task chưa xong của từng project (đếm bằng _count, không lặp query).
  async list(userId: string) {
    const projects = await prisma.project.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
      select: { ...PROJECT_SELECT, _count: { select: { tasks: { where: { isCompleted: false } } } } },
    });
    return projects.map(({ _count, ...project }) => ({ ...project, openTaskCount: _count.tasks }));
  }

  async create(userId: string, input: CreateProjectInput) {
    return prisma.project.create({ data: { ...input, userId }, select: PROJECT_SELECT });
  }

  async update(userId: string, id: string, input: UpdateProjectInput) {
    await this.findOwned(userId, id);
    return prisma.project.update({ where: { id }, data: input, select: PROJECT_SELECT });
  }

  // Xóa project: DB cascade xóa toàn bộ task bên trong.
  async remove(userId: string, id: string) {
    await this.findOwned(userId, id);
    await prisma.project.delete({ where: { id } });
  }

  // Toàn bộ task của project dựng thành cây (gốc → con → cháu) từ một lần query.
  async taskTree(userId: string, id: string) {
    const project = await this.findOwned(userId, id);
    const tasks = await prisma.task.findMany({ where: { projectId: id, userId }, orderBy: { createdAt: 'asc' }, select: TASK_SELECT });
    return { project, tasks: buildTaskTree(tasks) };
  }

  // Project của người khác cũng trả 404 để không lộ là id đó có tồn tại.
  async findOwned(userId: string, id: string) {
    const project = await prisma.project.findFirst({ where: { id, userId }, select: PROJECT_SELECT });
    if (!project) throw new AppError(ERRORS.PROJECT_NOT_FOUND);
    return project;
  }
}

export const projectService = new ProjectService();
