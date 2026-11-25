/**
 * POPO LIVE — B12 PROMPT 3 RUNNER
 * Invokes B12 Prompt 3 Database, SSL & Migrations 001-062 test suite with tsx.
 */

const { spawn } = require('child_process');
const path = require('path');

const webDir = path.resolve(__dirname, 'apps/web');

const child = spawn(
  'npx',
  ['tsx', './test/test-b12-prompt3-database-ssl.ts'],
  {
    cwd: webDir,
    stdio: 'inherit',
    shell: true,
  }
);

child.on('close', (code) => {
  process.exit(code || 0);
});
