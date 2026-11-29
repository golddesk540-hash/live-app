const { Client } = require('ssh2');

function runOnVps(command) {
  return new Promise((resolve, reject) => {
    const conn = new Client();
    conn.on('ready', () => {
      conn.exec(command, (err, stream) => {
        if (err) {
          conn.end();
          return reject(err);
        }
        let stdout = '';
        let stderr = '';
        stream.on('data', d => stdout += d.toString());
        stream.stderr.on('data', d => stderr += d.toString());
        stream.on('close', (code) => {
          conn.end();
          resolve({ code, stdout, stderr });
        });
      });
    }).on('error', reject).connect({
      host: '169.58.50.184',
      port: 22,
      username: 'root',
      password: process.env.SSH_PASSWORD || 'Iftz@92071015',
      readyTimeout: 30000,
    });
  });
}

if (process.argv[2]) {
  runOnVps(process.argv.slice(2).join(' ')).then(res => {
    if (res.stdout) console.log(res.stdout);
    if (res.stderr) console.error(res.stderr);
    process.exit(res.code || 0);
  }).catch(err => {
    console.error('VPS Run Error:', err.message);
    process.exit(1);
  });
}

module.exports = { runOnVps };
