// Learner bundle budget. Run after `npm run build`.
// Sums the gzipped size (zlib level 9, KiB) of the JS and CSS that index.html loads up front
// (entry + modulepreloads) and fails if it exceeds the budget, or if a studio chunk loads up front.
// Studio chunks are named `studio-*` by vite.config.ts. Static studio imports in learner code are
// caught earlier by the no-restricted-imports lint rule.
// Raise the budget only on purpose, in the same PR as the change that needs it.
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const BUDGET_KIB = { js: 125, css: 15 };
const dist = fileURLToPath(new URL('../dist/', import.meta.url));

let html;
try {
  html = readFileSync(dist + 'index.html', 'utf8');
} catch {
  console.error(`${dist}index.html not found. Run \`npm run build\` first.`);
  process.exit(1);
}

const refs = [...html.matchAll(/(?:src|href)="(?:\.?\/)?(assets\/[^"]+\.(js|css))"/g)].map((m) => ({ path: m[1], kind: m[2] }));
if (!refs.some((r) => r.kind === 'js')) {
  console.error('No JS assets found in dist/index.html. The asset pattern in scripts/check-bundle.mjs needs updating.');
  process.exit(1);
}

const totals = { js: 0, css: 0 };
let failed = false;

for (const { path, kind } of refs) {
  const gz = gzipSync(readFileSync(dist + path), { level: 9 }).length;
  totals[kind] += gz;
  console.log(`${(gz / 1024).toFixed(1).padStart(7)} KiB gz  ${path}`);
  if (/^assets\/studio-/.test(path)) {
    console.error(`  studio chunk is loaded up front: ${path}. Keep studio behind React.lazy.`);
    failed = true;
  }
}

for (const kind of ['js', 'css']) {
  const kib = totals[kind] / 1024;
  const ok = kib <= BUDGET_KIB[kind];
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${kind}: ${kib.toFixed(1)} KiB gz of ${BUDGET_KIB[kind]} KiB budget`);
  if (!ok) failed = true;
}

process.exit(failed ? 1 : 0);
