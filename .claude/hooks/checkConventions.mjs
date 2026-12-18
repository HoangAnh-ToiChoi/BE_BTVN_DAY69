// PostToolUse (Write|Edit|MultiEdit): quét quy ước file vừa ghi, có vấn đề thì báo lại cho Claude sửa ngay.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { emit, readHookInput, REPO_ROOT, toRelPath } from './lib/hookIo.mjs';
import { conventionProblems } from './lib/policy.mjs';

const filePath = readHookInput().tool_input?.file_path;
if (!filePath) process.exit(0);

const relPath = toRelPath(filePath);
const absPath = path.resolve(REPO_ROOT, relPath);
if (!existsSync(absPath)) process.exit(0);

const problems = conventionProblems(relPath, readFileSync(absPath, 'utf8'));
if (problems.length) {
  emit({ decision: 'block', reason: `Vi phạm quy ước CLAUDE.md:\n${problems.join('\n')}` });
}
