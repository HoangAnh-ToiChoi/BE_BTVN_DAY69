// Đọc input JSON của hook từ stdin, đổi đường dẫn tuyệt đối về dạng tương đối so với gốc repo.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';

export const REPO_ROOT = process.env.CLAUDE_PROJECT_DIR || process.cwd();

export function readHookInput() {
  try {
    return JSON.parse(readFileSync(0, 'utf8') || '{}');
  } catch {
    return {};
  }
}

export function toRelPath(filePath) {
  return path.relative(REPO_ROOT, path.resolve(REPO_ROOT, filePath)).split(path.sep).join('/');
}

export function git(args) {
  try {
    return execSync(`git ${args}`, { cwd: REPO_ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return '';
  }
}

export function emit(payload) {
  process.stdout.write(JSON.stringify(payload));
}

export function denyTool(reason) {
  emit({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } });
}
