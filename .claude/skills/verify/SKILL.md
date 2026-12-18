---
name: verify
description: Cổng kiểm tra trước khi báo xong, commit hoặc merge vào dev — chạy typecheck/test (API), lint/build (UI, admin), test hook, rồi đối chiếu checklist CLAUDE.md và in báo cáo PASS/FAIL. Dùng sau mỗi task trong spec hoặc khi người dùng gõ /verify.
---

# Verify

**Bằng chứng trước khẳng định:** chỉ ghi PASS khi đã chạy lệnh và thấy kết quả.

## 1. Phạm vi
```bash
git status --short
git diff --name-only dev...HEAD
```
Ghi lại phần đã đổi: `project-api/`, `project-ui/`, `project-admin/`, `.claude/hooks/`.

## 2. Chạy theo phần đã đổi

| Đổi ở | Lệnh (trong thư mục đó) |
|---|---|
| `project-api` | `npm run typecheck` · `npm test` |
| `project-ui`, `project-admin` | `npm run lint` · `npm run build` |
| `.claude/hooks` | `node --test .claude/hooks/tests/*.test.mjs` (gốc repo) |

Lỗi → sửa nguyên nhân rồi chạy lại, nhưng tính vào giới hạn **3 lần** của task (CLAUDE.md mục 1.1). Không tắt lint, không xóa test để cho qua.

## 3. Checklist
Trả lời từng dòng checklist CLAUDE.md mục 1.3, có dẫn chứng (tên file, tên test).

## 4. Báo cáo
```
VERIFY — <nhánh>
API    typecheck PASS · test PASS (n/n)
UI     lint PASS · build PASS
Admin  —
Hook   PASS
Checklist: 5/5
```
Ghi một dòng vào `docs/progress.md` cho task tương ứng.
