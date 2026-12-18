import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { bashDecision, conventionProblems, fileDecision, uncommittedSource } from '../lib/policy.mjs';

test('chặn sửa .env thật, cho sửa .env.example', () => {
  assert.equal(fileDecision('project-api/.env', { exists: true }).action, 'deny');
  assert.equal(fileDecision('project-ui/.env.local', { exists: false }).action, 'deny');
  assert.equal(fileDecision('project-api/.env.example', { exists: true }), null);
});

test('chặn sửa migration đã có, cho tạo mới', () => {
  const sql = 'project-api/prisma/migrations/20261203_init/migration.sql';
  assert.equal(fileDecision(sql, { exists: true }).action, 'deny');
  assert.equal(fileDecision(sql, { exists: false }), null);
});

test('chặn lệnh nguy hiểm', () => {
  assert.equal(bashDecision('git push --force origin dev', { branch: 'feat/x' }).action, 'deny');
  assert.equal(bashDecision('git push -f', { branch: 'feat/x' }).action, 'deny');
  assert.equal(bashDecision('rm -rf node_modules', { branch: 'feat/x' }).action, 'deny');
  assert.equal(bashDecision('npx prisma migrate reset', { branch: 'feat/x' }).action, 'deny');
  assert.equal(bashDecision('git push origin feat/x', { branch: 'feat/x' }), null);
});

test('chặn commit thẳng trên dev/main, cho commit trên nhánh feat', () => {
  assert.equal(bashDecision('git commit -m "x"', { branch: 'dev' }).action, 'deny');
  assert.equal(bashDecision('git commit -m "x"', { branch: 'main' }).action, 'deny');
  assert.equal(bashDecision('git commit -m "x"', { branch: 'feat/auth' }), null);
  assert.equal(bashDecision('git merge --no-ff feat/auth', { branch: 'dev' }), null);
});

test('quét quy ước: số dòng, console.log, any', () => {
  const long = Array.from({ length: 120 }, () => 'x').join('\n');
  assert.equal(conventionProblems('project-api/src/controllers/a.controller.ts', long).length, 1);
  assert.equal(conventionProblems('project-api/src/services/a.service.ts', long).length, 0);
  assert.match(conventionProblems('project-api/src/a.ts', 'console.log(1)')[0], /console\.log/);
  assert.equal(conventionProblems('project-api/src/server.ts', 'console.log(1)').length, 0);
  assert.match(conventionProblems('project-api/src/a.ts', 'const x: any = 1')[0], /any/);
  assert.equal(conventionProblems('docs/spec.md', 'console.log(1)').length, 0);
});

test('stopGate chỉ để ý file mã nguồn', () => {
  const status = [' M project-api/src/app.ts', '?? docs/note.md', '?? project-ui/src/App.jsx', ' M README.md'];
  assert.deepEqual(uncommittedSource(status), ['project-api/src/app.ts', 'project-ui/src/App.jsx']);
});

test('chặn xóa đệ quy bằng cú pháp PowerShell', () => {
  const at = { branch: 'feat/x' };
  assert.equal(bashDecision('Remove-Item -Recurse -Force node_modules', at).action, 'deny');
  assert.equal(bashDecision('ri .\\dist -Force -Recurse', at).action, 'deny');
  assert.equal(bashDecision('rm -r -fo dist', at).action, 'deny');
  assert.equal(bashDecision('Remove-Item .\\a.txt -Force', at), null);
  assert.equal(bashDecision('Get-ChildItem -Recurse -Force', at), null);
});

test('settings bắt cả tool Bash lẫn PowerShell', () => {
  const settings = JSON.parse(readFileSync(new URL('../../settings.json', import.meta.url), 'utf8'));
  const matcher = settings.hooks.PreToolUse[0].matcher.split('|');
  assert.ok(matcher.includes('Bash') && matcher.includes('PowerShell'));
});
