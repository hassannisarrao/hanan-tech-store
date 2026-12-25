import { spawnSync } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const targets = ['api', 'server', 'scripts', 'shared', 'vite.config.js'];
const files = [];

function collect(target) {
  const absolutePath = path.join(projectRoot, target);
  const stats = statSync(absolutePath);
  if (stats.isFile()) {
    if (absolutePath.endsWith('.js') || absolutePath.endsWith('.mjs')) files.push(absolutePath);
    return;
  }
  for (const entry of readdirSync(absolutePath)) {
    collect(path.join(target, entry));
  }
}

for (const target of targets) collect(target);

let failed = false;
for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', file], { stdio: 'inherit' });
  if (result.status !== 0) failed = true;
}

if (failed) {
  console.error('Syntax check failed.');
  process.exitCode = 1;
} else {
  console.log(`Syntax check passed for ${files.length} server/shared files.`);
}
