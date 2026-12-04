// PostToolUse hook: format the file Claude just edited, so diffs never carry
// style noise and `pnpm format:check` in CI stays green.
import { execFileSync } from 'node:child_process';

let input = '';
for await (const chunk of process.stdin) input += chunk;

const file = JSON.parse(input)?.tool_input?.file_path;
if (typeof file === 'string') {
  try {
    execFileSync('pnpm', ['exec', 'prettier', '--write', '--ignore-unknown', file], {
      stdio: 'ignore',
    });
  } catch {
    // Ignored files and syntax errors are reported by lint and typecheck later.
  }
}
