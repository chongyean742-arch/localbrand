import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptDir, '..');
const frontendDir = path.join(rootDir, 'frontend');
const backendEntry = path.join(rootDir, 'backend', 'server.js');
const viteBin = path.join(frontendDir, 'node_modules', 'vite', 'bin', 'vite.js');

const children = [
  spawn(process.execPath, ['--watch', backendEntry], { cwd: rootDir, stdio: 'inherit' }),
  spawn(process.execPath, [viteBin], { cwd: frontendDir, stdio: 'inherit' }),
];

let closing = false;
const shutdown = (exitCode = 0) => {
  if (closing) return;
  closing = true;
  for (const child of children) {
    if (!child.killed) child.kill('SIGTERM');
  }
  process.exit(exitCode);
};

for (const child of children) {
  child.on('exit', (code) => {
    if (!closing && code && code !== 0) {
      shutdown(code);
    }
  });
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
