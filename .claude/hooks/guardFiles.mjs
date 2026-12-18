// PreToolUse (Write|Edit|MultiEdit): chặn sửa .env thật và migration đã tạo.
import { existsSync } from 'node:fs';
import path from 'node:path';

import { denyTool, readHookInput, REPO_ROOT, toRelPath } from './lib/hookIo.mjs';
import { fileDecision } from './lib/policy.mjs';

const filePath = readHookInput().tool_input?.file_path;
if (!filePath) process.exit(0);

const relPath = toRelPath(filePath);
const decision = fileDecision(relPath, { exists: existsSync(path.resolve(REPO_ROOT, relPath)) });
if (decision) denyTool(decision.reason);
