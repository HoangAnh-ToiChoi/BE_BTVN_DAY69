// Seed dữ liệu demo. Chạy lại nhiều lần vẫn ra đúng một bộ dữ liệu (xóa project cũ của tài khoản demo rồi tạo lại).
import bcrypt from 'bcrypt';

import { prisma } from '../src/libs/prisma.js';
import { localDateKey, localToUtc } from '../src/utils/dateRange.js';

const TZ = 'Asia/Ho_Chi_Minh';

const ACCOUNTS = [
  { email: 'admin@todo.local', name: 'Quản trị viên', password: 'Admin@123', role: 'ADMIN' as const },
  { email: 'user@todo.local', name: 'Lan Nguyễn', password: 'User@1234', role: 'USER' as const },
  { email: 'minh@todo.local', name: 'Minh Trần', password: 'User@1234', role: 'USER' as const },
];

// Ngày tương đối so với hôm nay (giờ VN): offset 0 = hôm nay, -1 = hôm qua
function due(offset: number, time?: string) {
  const date = localDateKey(new Date(Date.now() + offset * 24 * 60 * 60 * 1000), TZ);
  return { dueAt: localToUtc(date, time, TZ), hasTime: Boolean(time) };
}

type SeedTask = { title: string; priority?: number; due?: ReturnType<typeof due>; done?: boolean; children?: SeedTask[] };

async function createTasks(userId: string, projectId: string, tasks: SeedTask[], parentId: string | null = null, depth = 1) {
  for (const task of tasks) {
    const created = await prisma.task.create({
      data: {
        title: task.title,
        priority: task.priority ?? 4,
        ...(task.due ?? {}),
        isCompleted: Boolean(task.done),
        completedAt: task.done ? new Date() : null,
        depth,
        parentId,
        projectId,
        userId,
      },
    });
    if (task.children) await createTasks(userId, projectId, task.children, created.id, depth + 1);
  }
}

async function upsertAccount(account: (typeof ACCOUNTS)[number]) {
  const passwordHash = await bcrypt.hash(account.password, 10);
  const data = { name: account.name, passwordHash, role: account.role, isVerified: true, isLocked: false };
  return prisma.user.upsert({ where: { email: account.email }, update: data, create: { email: account.email, ...data } });
}

async function main() {
  const [, lan, minh] = await Promise.all(ACCOUNTS.map(upsertAccount));
  await prisma.project.deleteMany({ where: { userId: { in: [lan.id, minh.id] } } });

  const work = await prisma.project.create({ data: { name: 'Công việc', color: '#db4c3f', userId: lan.id } });
  const study = await prisma.project.create({ data: { name: 'Học tập', color: '#246fe0', userId: lan.id } });
  const personal = await prisma.project.create({ data: { name: 'Cá nhân', color: '#058527', userId: lan.id } });

  await createTasks(lan.id, work.id, [
    { title: 'Họp team đầu tuần', priority: 2, due: due(0, '09:00') },
    { title: 'Gửi báo cáo tháng', priority: 1, due: due(-2) },
    { title: 'Review pull request', priority: 3, due: due(2, '15:00') },
    { title: 'Cập nhật tài liệu API', due: due(5) },
  ]);
  await createTasks(lan.id, study.id, [
    {
      title: 'Làm đồ án Todoist',
      priority: 1,
      due: due(3),
      children: [
        { title: 'Thiết kế database', priority: 2, due: due(-1), done: true },
        { title: 'Viết API', priority: 1, due: due(1), children: [{ title: 'Route đăng nhập', due: due(0, '20:00') }, { title: 'Route task', due: due(1) }] },
        { title: 'Viết giao diện', priority: 2, due: due(3) },
      ],
    },
    { title: 'Ôn thi cuối kỳ', priority: 2, due: due(6) },
    { title: 'Đọc chương 5 sách mạng máy tính', due: due(-3, '21:00') },
  ]);
  await createTasks(lan.id, personal.id, [
    { title: 'Đi chợ cuối tuần', priority: 3, due: due(0) },
    { title: 'Tập thể dục', due: due(0, '06:00'), done: true },
    { title: 'Đóng tiền điện', priority: 1, due: due(4) },
    { title: 'Lên kế hoạch du lịch Tết' },
  ]);

  const minhProject = await prisma.project.create({ data: { name: 'Việc nhà', color: '#eb8909', userId: minh.id } });
  await createTasks(minh.id, minhProject.id, [{ title: 'Sửa vòi nước', priority: 2, due: due(1) }]);

  const taskCount = await prisma.task.count({ where: { userId: lan.id } });
  process.stdout.write(`Seed xong: 3 tài khoản, ${taskCount} task cho user@todo.local\n`);
}

main()
  .catch((error: unknown) => {
    process.stderr.write(`${error instanceof Error ? error.stack : String(error)}\n`);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
