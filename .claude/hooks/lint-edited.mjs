// PostToolUse hook (Write|Edit): lint the file Claude just changed with oxlint.
// Errors go back to Claude (exit 2) so it fixes them in the same turn; warnings are ignored.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join, relative } from 'node:path';

let input = '';
for await (const chunk of process.stdin) input += chunk;

let file;
try {
  const payload = JSON.parse(input);
  file = payload.tool_input?.file_path ?? payload.tool_response?.filePath;
} catch {
  process.exit(0);
}
if (!file || !/\.(ts|tsx|js|mjs)$/.test(file)) process.exit(0);

// Git Bash style paths (/c/Users/...) to Windows form, so relative() works on both.
const native = (p) => (process.platform === 'win32' ? p.replace(/^\/([a-z])\//i, '$1:/') : p);
const root = native(process.env.CLAUDE_PROJECT_DIR ?? process.cwd());
const rel = relative(root, native(file));
if (rel.startsWith('..') || /^(node_modules|dist|dev-dist)[\\/]/.test(rel)) process.exit(0);

const oxlint = join(root, 'node_modules', 'oxlint', 'bin', 'oxlint');
if (!existsSync(oxlint)) {
  process.stderr.write('lint hook skipped: oxlint not installed (run npm install).\n');
  process.exit(0);
}

const res = spawnSync(process.execPath, [oxlint, '--quiet', rel], { cwd: root, encoding: 'utf8' });
if (res.error) {
  process.stderr.write(`lint hook could not run oxlint: ${res.error.message}\n`);
  process.exit(0);
}
if (res.status !== 0) {
  process.stderr.write(`oxlint found errors in ${rel}:\n${res.stdout}${res.stderr}`);
  process.exit(2);
}
