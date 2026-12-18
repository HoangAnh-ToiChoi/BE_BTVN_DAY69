// PreToolUse (Bash, PowerShell): chặn force-push, rm -rf, migrate reset, commit thẳng lên dev/main.
import { denyTool, git, readHookInput } from './lib/hookIo.mjs';
import { bashDecision } from './lib/policy.mjs';

const command = readHookInput().tool_input?.command;
if (!command) process.exit(0);

const branch = git('branch --show-current').trim();
const decision = bashDecision(command, { branch });
if (decision) denyTool(decision.reason);
