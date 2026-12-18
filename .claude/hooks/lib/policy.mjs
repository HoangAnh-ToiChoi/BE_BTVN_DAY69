// Luật thuần cho các hook (không đọc file, không gọi git) để test được bằng node --test.

const ENV_FILE = /(^|\/)\.env($|\.)/;
const MIGRATION_SQL = /(^|\/)prisma\/migrations\/[^/]+\/migration\.sql$/;

// Sửa file nhạy cảm: .env thật (trừ .env.example) và migration đã tạo.
export function fileDecision(relPath, { exists }) {
  if (ENV_FILE.test(relPath) && !relPath.endsWith('.env.example')) {
    return { action: 'deny', reason: `Không sửa ${relPath}: file chứa bí mật. Sửa .env.example rồi nhờ người dùng tự chép giá trị.` };
  }
  if (MIGRATION_SQL.test(relPath) && exists) {
    return { action: 'deny', reason: `Không sửa migration đã tạo (${relPath}). Đổi schema.prisma rồi chạy "npx prisma migrate dev --name <tên>" để sinh migration mới.` };
  }
  return null;
}

const BASH_RULES = [
  { pattern: /git\s+push\b[^\n]*\s(--force(-with-lease)?|-f)\b/, reason: 'Cấm force-push (CLAUDE.md mục 1).' },
  { pattern: /\brm\s+-[a-zA-Z]*(rf|fr)[a-zA-Z]*\b/, reason: 'Cấm rm -rf. Xóa từng file cụ thể hoặc dùng git stash.' },
  // PowerShell: -Recurse đi cùng -Force (viết tắt, đảo thứ tự vẫn bắt)
  { pattern: /(^|[;|&{]\s*)(Remove-Item|ri|rm|rmdir|rd|del)\b(?=[^\n;|]*\s-r[a-z]*\b)(?=[^\n;|]*\s-fo[a-z]*\b)/i, reason: 'Cấm Remove-Item -Recurse -Force. Xóa từng file cụ thể hoặc dùng git stash.' },
  { pattern: /prisma\s+migrate\s+reset\b/, reason: 'Cấm prisma migrate reset: xóa sạch dữ liệu DB. Hỏi người dùng trước.' },
];

// Lệnh shell nguy hiểm; commit thẳng lên dev/main cũng bị chặn.
export function bashDecision(command, { branch }) {
  const hit = BASH_RULES.find((rule) => rule.pattern.test(command));
  if (hit) return { action: 'deny', reason: hit.reason };
  if (/\bgit\s+commit\b/.test(command) && ['dev', 'main'].includes(branch)) {
    return { action: 'deny', reason: `Đang ở nhánh ${branch}. Tạo nhánh feat/… từ dev rồi commit ở đó, sau đó merge --no-ff vào dev.` };
  }
  return null;
}

function lineLimit(relPath) {
  if (/^project-api\/src\/controllers\//.test(relPath)) return 100;
  if (/^project-api\/src\/services\//.test(relPath)) return 200;
  if (/^project-api\/src\//.test(relPath)) return 250;
  if (/^project-(ui|admin)\/src\/.*\/use[A-Z]\w*\.js$/.test(relPath)) return 150;
  if (/^project-(ui|admin)\/src\/.*\.jsx$/.test(relPath)) return 200;
  return null;
}

// Quy ước CLAUDE.md mục 2 cho file mã nguồn vừa ghi. Trả danh sách vấn đề (rỗng = ổn).
export function conventionProblems(relPath, content) {
  if (!/^project-(api|ui|admin)\/src\//.test(relPath)) return [];

  const problems = [];
  const lines = content.split(/\r?\n/).length;
  const limit = lineLimit(relPath);
  if (limit && lines > limit) problems.push(`${relPath}: ${lines} dòng > ${limit}. Tách file.`);
  if (/console\.log\(/.test(content) && !relPath.endsWith('/server.ts')) problems.push(`${relPath}: còn console.log.`);
  if (/\.ts$/.test(relPath) && /(:\s*any\b|\bas\s+any\b|<any>)/.test(content)) problems.push(`${relPath}: dùng kiểu any.`);

  return problems;
}

// Stop: còn file mã nguồn chưa commit thì nhắc chạy /verify và commit.
export function uncommittedSource(statusLines) {
  return statusLines
    .map((line) => line.slice(3).trim().replace(/^"|"$/g, ''))
    .filter((path) => /^(project-(api|ui|admin)\/(src|tests|prisma)\/|\.claude\/hooks\/)/.test(path));
}
