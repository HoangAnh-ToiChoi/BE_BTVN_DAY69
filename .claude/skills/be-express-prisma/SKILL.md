---
name: be-express-prisma
description: Viết backend production-grade bằng ExpressJS + TypeScript + Prisma 7 + MySQL/PostgreSQL. Dùng khi xây API, thiết kế schema, viết service/middleware, xử lý auth, quyền sở hữu dữ liệu, ngày giờ/múi giờ, aggregation query, hoặc viết test API. Tạo code rõ ràng, an toàn, có test, tránh lối viết "CRUD cho xong".
---

**Database:** đề bài gợi ý PostgreSQL. Dự án này **chủ động chọn MySQL 8** (quyết định của người làm, không phải nhầm đề). Dự án khác dùng PostgreSQL thì đổi adapter sang `PrismaPg`, các nguyên tắc dưới đây giữ nguyên.

Skill này hướng dẫn viết backend chắc chắn, dễ đọc, dễ chấm: mỗi dòng code có lý do, mọi quy tắc nghiệp vụ có test chứng minh. Người dùng đưa yêu cầu backend: một endpoint, một module, một schema, hoặc cả API.

## Backend Thinking

Trước khi viết code, trả lời đủ các câu sau:
- **Ai gọi?** Công khai, user đã đăng nhập, hay admin? Token hết hạn, tài khoản bị khóa thì sao?
- **Dữ liệu của ai?** Bản ghi thuộc user nào. Mọi query phải chứng minh được "cái này là của mày".
- **Bất biến là gì?** Những điều luôn đúng dù gọi API theo thứ tự nào (vd: sub-task không sâu quá 3 tầng, token chỉ dùng 1 lần).
- **Hỏng ở đâu?** Đầu vào sai, không tìm thấy, trùng, hết hạn, DB chết. Mỗi trường hợp ra mã lỗi gì, HTTP status nào.
- **Đo bằng gì?** Test nào chứng minh nó đúng. Viết test trước khi viết service.

**QUAN TRỌNG:** Chọn cách đơn giản nhất đáp ứng đủ bất biến. Backend tốt không nhiều lớp, mà là ít bất ngờ.

## Cấu trúc thư mục

```
project-api/
├── prisma.config.ts      # datasource.url nằm ở đây
├── prisma/               # schema.prisma, migrations/, seed.ts
├── generated/            # Prisma Client sinh ra, không commit
├── src/
│   ├── app.ts, server.ts
│   ├── configs/ constants/ libs/ middlewares/ types/ utils/
│   └── routes/ → controllers/ → services/ , validations/
└── tests/                # vitest + supertest, DB test riêng
```

## Mẫu code route → controller → service

```ts
// validations/project.validation.ts
export const idParam = z.object({ id: z.string().trim().min(1).max(40) });
export const createProjectSchema = z.object({
  name: z.string().trim().min(1).max(100),
  color: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/),
});
export type CreateProjectInput = z.infer<typeof createProjectSchema>;

// routes/project.route.ts
projectRouter.use(auth);
projectRouter.post('/', validate(createProjectSchema), c.create);
projectRouter.delete('/:id', validate(idParam, 'params'), c.remove);

// controllers/project.controller.ts (trong class, không try/catch)
async create(req: Request, res: Response) {
  return res.success(await projectService.create(req.user!.id, req.valid.body as CreateProjectInput), 201);
}

// services/project.service.ts (trong class)
async create(userId: string, input: CreateProjectInput) {
  return prisma.project.create({ data: { ...input, userId }, select: PROJECT_SELECT });
}

async findOwned(userId: string, id: string) {
  const project = await prisma.project.findFirst({ where: { id, userId }, select: PROJECT_SELECT });
  if (!project) throw new AppError(ERRORS.PROJECT_NOT_FOUND); // 404, không 403
  return project;
}
```

## Lỗi hay gặp với Prisma 7 + MySQL

- Kết nối lỗi dù `.env` đúng: biến `DB_*` bị đọc trước khi dotenv nạp. Đặt `import 'dotenv/config'` ngay trong file cấu hình DB.
- MySQL 8 từ chối đăng nhập (`caching_sha2_password`): thêm `allowPublicKeyRetrieval: true` cho adapter.
- Quan hệ tự trỏ báo vòng tham chiếu: đặt `onUpdate: NoAction`.
- `npm i prisma` không kèm số phiên bản sẽ kéo bản 8 RC (tính đến 12/2026). Luôn ghi `prisma@7`.

## Guidelines

- **Cấu trúc:** `route → controller → service → prisma`. Route khai báo middleware (auth, requireRole, validate). Controller chỉ lấy input từ `req`, gọi service, trả `res.success`. Service giữ nghiệp vụ và ném `AppError`. Không gọi Prisma trong controller.
- **Validation:** zod ở biên (body/query/params). `z.coerce.number()` cho query số, có min/max. Chuỗi luôn có `.trim()` và `.max()`. Dữ liệu đã qua validate mới vào service.
- **Lỗi:** bảng mã lỗi tập trung `{ status, code, message }`. Một error handler cuối chuỗi đổi `AppError`, `ZodError` và lỗi Prisma (`P2002` → 409, `P2025` → 404) ra JSON thống nhất. Không `try/catch` chỉ để đổi tên lỗi.
- **Quyền sở hữu:** `where: { id, userId }` thay vì đọc theo id rồi so sánh. Không thấy thì trả 404 để không lộ bản ghi tồn tại. Id cha/con nhận từ client cũng phải kiểm tra thuộc cùng user.
- **Prisma 7:**
  - Cấu hình nằm ở `prisma.config.ts` (đọc `.env` bằng `dotenv/config`). `datasource` trong schema không có `url`.
  - Client sinh vào `generated/`, khởi tạo với driver adapter (`PrismaMariaDb` cho MySQL, `PrismaPg` cho PostgreSQL).
  - Quan hệ tự tham chiếu (`parentId`) cần tên quan hệ và `onDelete` rõ ràng. Trên MySQL thì đặt `onUpdate: NoAction` cho quan hệ tự trỏ.
- **Giao dịch:** nhiều thao tác phải cùng thành hoặc cùng hỏng (đổi mật khẩu + thu hồi token, đánh dấu token đã dùng) thì bọc trong `prisma.$transaction`.
- **Ngày giờ:** DB lưu UTC. "Hôm nay" là khái niệm theo múi giờ người dùng: tính `[đầu ngày, đầu ngày mai)` theo múi giờ của họ, đổi ra UTC rồi mới query. Dùng khoảng nửa mở `gte`/`lt`, không dùng `lte 23:59:59`. Test bằng đồng hồ giả (`vi.setSystemTime`), có ca sát nửa đêm.
- **Aggregation:** đếm và gộp bằng `count`, `groupBy`, `_count`, `aggregate`. Đọc độc lập thì chạy song song bằng `Promise.all`. Không query trong vòng lặp (N+1).
- **Bảo mật:**
  - Mật khẩu hash bằng bcrypt. Token một lần (xác thực email, reset) sinh bằng `crypto.randomBytes` và chỉ lưu hash SHA-256, có hạn dùng.
  - "Quên mật khẩu" luôn trả 200 để không lộ email nào đã đăng ký.
  - Secret chỉ đọc từ biến môi trường; thiếu thì dừng app ngay khi khởi động.
- **Trả dữ liệu:** dùng `select` để chọn cột, không bao giờ trả `passwordHash` hay token. Danh sách có phân trang hoặc giới hạn số lượng.
- **Test:** vitest + supertest gọi app thật trên DB test riêng, xóa dữ liệu trước mỗi file. Mỗi endpoint có ít nhất 3 ca: đúng, đầu vào sai, không có quyền hoặc không tìm thấy. Dịch vụ ngoài (SMTP) thay bằng bản giả.

NEVER:
- Tin `userId`, `role`, `projectId` của cha… do client gửi lên.
- Trả 500 cho lỗi do người dùng gây ra.
- Dùng `any`, hoặc `as` để ép kiểu cho qua typecheck.
- Lưu token gốc hay mật khẩu gốc vào DB.
- Dùng `new Date()` ở server để tính "hôm nay" mà không có múi giờ.
- Để `console.log` trong code nghiệp vụ.

Chốt: mỗi quy tắc trong spec phải chỉ ra được một đoạn code thực thi nó và một test chứng minh nó. Không chỉ ra được thì chưa xong.
