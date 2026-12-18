import { prisma } from '../libs/prisma.js';
import { dayRange, localDateKey, nextDateKeys, startOfTodayIn } from '../utils/dateRange.js';
import { TASK_WITH_CONTEXT_SELECT } from './taskShape.js';

const UPCOMING_DAYS = 7;
const SEARCH_LIMIT = 50;
const ORDER_BY_DUE = [{ dueAt: 'asc' as const }, { priority: 'asc' as const }];

class TaskViewService {
  // Hôm nay theo múi giờ người dùng, gồm cả task đã xong (FE hiện gạch ngang).
  async today(userId: string, tz: string) {
    const { start, end } = dayRange(tz);
    return prisma.task.findMany({ where: { userId, dueAt: { gte: start, lt: end } }, orderBy: ORDER_BY_DUE, select: TASK_WITH_CONTEXT_SELECT });
  }

  // 7 ngày kể từ hôm nay, chỉ task chưa xong, luôn đủ 7 nhóm (nhóm trống là mảng rỗng).
  async upcoming(userId: string, tz: string) {
    const { start, end } = dayRange(tz, UPCOMING_DAYS);
    const tasks = await prisma.task.findMany({
      where: { userId, isCompleted: false, dueAt: { gte: start, lt: end } },
      orderBy: ORDER_BY_DUE,
      select: TASK_WITH_CONTEXT_SELECT,
    });

    const groups = new Map(nextDateKeys(tz, UPCOMING_DAYS).map((date) => [date, [] as typeof tasks]));
    for (const task of tasks) groups.get(localDateKey(task.dueAt!, tz))?.push(task);

    return [...groups].map(([date, items]) => ({ date, tasks: items }));
  }

  // Quá hạn: có giờ thì qua giờ đó; chỉ có ngày thì phải qua hết ngày đó.
  async overdue(userId: string, tz: string) {
    const now = new Date();
    return prisma.task.findMany({
      where: {
        userId,
        isCompleted: false,
        OR: [
          { hasTime: true, dueAt: { lt: now } },
          { hasTime: false, dueAt: { lt: startOfTodayIn(tz, now) } },
        ],
      },
      orderBy: ORDER_BY_DUE,
      select: TASK_WITH_CONTEXT_SELECT,
    });
  }

  // Collation utf8mb4 *_ci của MySQL đã không phân biệt hoa thường.
  async search(userId: string, q: string) {
    return prisma.task.findMany({
      where: { userId, title: { contains: q } },
      orderBy: [{ isCompleted: 'asc' }, { createdAt: 'desc' }],
      take: SEARCH_LIMIT,
      select: TASK_WITH_CONTEXT_SELECT,
    });
  }
}

export const taskViewService = new TaskViewService();
