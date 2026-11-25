/**
 * POPO LIVE — B11 PROMPT 5 RUNNER
 * Invokes test suite inside apps/web environment with tsx.
 */

const { spawn } = require('child_process');
const path = require('path');

const webDir = path.resolve(__dirname, 'apps/web');

const child = spawn(
  'npx',
  ['tsx', './test/test-b11-prompt5-otp-storage.ts'],
  {
    cwd: webDir,
    stdio: 'inherit',
    shell: true,
  }
);

child.on('close', (code) => {
  process.exit(code || 0);
});
