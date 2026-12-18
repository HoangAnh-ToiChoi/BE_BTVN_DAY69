import { subDays } from 'date-fns';

import { AppError, ERRORS } from '../constants/errors.js';
import { prisma } from '../libs/prisma.js';
import { startOfTodayIn } from '../utils/dateRange.js';
import type { ListUsersInput } from '../validations/admin.validation.js';
import { authTokenService } from './authToken.service.js';

const ADMIN_USER_SELECT = { id: true, email: true, name: true, role: true, isVerified: true, isLocked: true, createdAt: true } as const;
const TOP_USERS = 5;

class AdminService {
  async listUsers({ page, pageSize, q }: ListUsersInput) {
    const where = q ? { email: { contains: q } } : {};
    const [total, users] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: { ...ADMIN_USER_SELECT, _count: { select: { tasks: true, projects: true } } },
      }),
    ]);

    const items = users.map(({ _count, ...user }) => ({ ...user, taskCount: _count.tasks, projectCount: _count.projects }));
    return { items, page, pageSize, total, totalPages: Math.ceil(total / pageSize) };
  }

  // Khóa thì thu hồi luôn refresh token; access token cũ bị middleware auth chặn ở request kế tiếp.
  async setLocked(adminId: string, userId: string, isLocked: boolean) {
    if (adminId === userId) throw new AppError(ERRORS.CANNOT_LOCK_SELF);
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
    if (!user) throw new AppError(ERRORS.USER_NOT_FOUND);

    const updated = await prisma.user.update({ where: { id: userId }, data: { isLocked }, select: ADMIN_USER_SELECT });
    if (isLocked) await authTokenService.revokeAll(userId, 'REFRESH');

    return updated;
  }

  // Mọi con số đếm bằng count/groupBy ở DB, chạy song song.
  async stats(tz: string) {
    const now = new Date();
    const overdueWhere = {
      isCompleted: false,
      OR: [
        { hasTime: true, dueAt: { lt: now } },
        { hasTime: false, dueAt: { lt: startOfTodayIn(tz, now) } },
      ],
    };

    const [totalUsers, newUsers, lockedUsers, totalTasks, completedTasks, overdueTasks, byPriority, topUsers] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { createdAt: { gte: subDays(now, 7) } } }),
      prisma.user.count({ where: { isLocked: true } }),
      prisma.task.count(),
      prisma.task.count({ where: { isCompleted: true } }),
      prisma.task.count({ where: overdueWhere }),
      prisma.task.groupBy({ by: ['priority'], _count: { _all: true }, orderBy: { priority: 'asc' } }),
      prisma.user.findMany({
        where: { tasks: { some: {} } },
        orderBy: { tasks: { _count: 'desc' } },
        take: TOP_USERS,
        select: { id: true, email: true, name: true, _count: { select: { tasks: true } } },
      }),
    ]);

    const priorityCounts = [1, 2, 3, 4].map((priority) => ({ priority, count: byPriority.find((row) => row.priority === priority)?._count._all ?? 0 }));

    return {
      users: { total: totalUsers, newLast7Days: newUsers, locked: lockedUsers },
      tasks: { total: totalTasks, completed: completedTasks, open: totalTasks - completedTasks, overdue: overdueTasks },
      byPriority: priorityCounts,
      topUsers: topUsers.map(({ _count, ...user }) => ({ ...user, taskCount: _count.tasks })),
    };
  }
}

export const adminService = new AdminService();
