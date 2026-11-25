/**
 * POPO LIVE — B12 PROMPT 2 RUNNER
 * Invokes B12 Prompt 2 Staff Admin Desk & Authorization test suite with tsx.
 */

const { spawn } = require('child_process');
const path = require('path');

const webDir = path.resolve(__dirname, 'apps/web');

const child = spawn(
  'npx',
  ['tsx', './test/test-b12-prompt2-staff-admin.ts'],
  {
    cwd: webDir,
    stdio: 'inherit',
    shell: true,
  }
);

child.on('close', (code) => {
  process.exit(code || 0);
});
