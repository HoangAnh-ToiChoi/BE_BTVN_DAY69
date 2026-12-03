# Nhật ký tiến độ

Mỗi lần đo một dòng: `Task | Lần | Kết quả | Lệnh | Ghi chú`. Tối đa 3 lần/task; lần 3 không đổi hướng (CLAUDE.md mục 1.1).

## Bị chặn

(chưa có)

## Nhật ký đo

| Task | Lần | Kết quả | Lệnh | Ghi chú |
|---|---|---|---|---|
| T0.1 | 1 | PASS | `git status` · `git check-ignore project-api/.env` | Repo public HoangAnh-ToiChoi/BE_BTVN_DAY69, nhánh main + dev |
| T0.2 | 1 | PASS | `wc -l CLAUDE.md` → 79 dòng | Đủ 6 mục: stack, cấu trúc, đặt tên, giới hạn dòng, quy tắc 3 lần, checklist |
| T0.3 | 1 | PASS | kiểm tra frontmatter 3 SKILL.md | be-express-prisma, new-endpoint, verify |
| T0.4 | 1 | FAIL | `node --test .claude/hooks/tests/` · giả lập guardFiles | Node 24 không nhận thư mục làm đối số test; JSON giả lập bị shell ăn dấu `\` |
| T0.4 | 2 | PASS | `node --test .claude/hooks/tests/*.test.mjs` 6/6 · giả lập sửa `project-api/.env` → deny · `rm -rf` → deny | Cùng hướng, sửa lệnh test và cách tạo JSON giả lập |
