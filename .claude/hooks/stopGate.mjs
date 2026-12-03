// Stop: còn file mã nguồn chưa commit thì nhắc chạy /verify, ghi progress và commit.
// Chỉ chặn một lần (stop_hook_active) để không lặp vô hạn khi cần hỏi người dùng.
import { emit, git, readHookInput } from './lib/hookIo.mjs';
import { uncommittedSource } from './lib/policy.mjs';

if (readHookInput().stop_hook_active) process.exit(0);

const files = uncommittedSource(git('status --porcelain').split('\n').filter(Boolean));
if (files.length) {
  emit({
    decision: 'block',
    reason: `Còn ${files.length} file mã nguồn chưa commit (vd ${files.slice(0, 3).join(', ')}). Chạy /verify, ghi docs/progress.md, commit rồi merge vào dev — hoặc giải thích cho người dùng vì sao dừng ở đây.`,
  });
}
