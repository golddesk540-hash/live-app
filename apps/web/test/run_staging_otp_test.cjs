const { Client } = require('ssh2');
const fs = require('fs');

const localFile = process.argv[2] || 'apps/web/test/test-t2-prompt1-real-otp.cjs';
const remoteFile = '/var/www/popo-live/' + localFile.replace(/\\/g, '/');

function executeWithRetry(retries = 3) {
  const conn = new Client();
  
  conn.on('error', (err) => {
    console.error('SSH Client Error:', err.message);
    if (retries > 0) {
      console.log(`Retrying in 2 seconds... (${retries} retries left)`);
      setTimeout(() => executeWithRetry(retries - 1), 2000);
    } else {
      process.exit(1);
    }
  });

  conn.on('ready', () => {
    conn.sftp((err, sftp) => {
      if (err) {
        console.error('SFTP Error:', err);
        conn.end();
        return;
      }

      const content = fs.readFileSync(localFile);
      sftp.writeFile(remoteFile, content, (writeErr) => {
        if (writeErr) {
          console.error('Write Error:', writeErr);
          conn.end();
          return;
        }

        const cmd = `cd /var/www/popo-live && node ${remoteFile}`;
        conn.exec(cmd, (execErr, stream) => {
          if (execErr) {
            console.error('Exec Error:', execErr);
            conn.end();
            return;
          }
          stream.on('data', d => process.stdout.write(d.toString()));
          stream.stderr.on('data', d => process.stderr.write(d.toString()));
          stream.on('close', (code) => {
            conn.end();
            process.exit(code || 0);
          });
        });
      });
    });
  }).connect({
    host: '169.58.50.184',
    port: 22,
    username: 'root',
    password: process.env.SSH_PASSWORD || 'Iftz@92071015',
    readyTimeout: 30000,
    keepaliveInterval: 10000,
  });
}

executeWithRetry();
