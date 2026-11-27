const fs = require('fs');
const path = require('path');
const { Client } = require('../apps/web/node_modules/ssh2');

const apkLocalPath = path.resolve(__dirname, '../apps/mobile/build/app/outputs/flutter-apk/app-debug.apk');
const apkRemotePath = '/var/www/popo-live/apps/web/public/popo-live.apk';
const apkOldRemotePath = '/var/www/popo-live/apps/web/public/popolive.apk';

console.log('Connecting to VPS (169.58.50.184)...');
const conn = new Client();

conn.on('ready', () => {
  console.log('✅ SSH connected.');

  conn.sftp((err, sftp) => {
    if (err) {
      console.error('SFTP Error:', err);
      conn.end();
      process.exit(1);
    }

    const fileSize = fs.statSync(apkLocalPath).size;
    console.log(`Uploading ${apkLocalPath} (${(fileSize / (1024 * 1024)).toFixed(1)} MB) to ${apkRemotePath}...`);

    sftp.fastPut(apkLocalPath, apkRemotePath, (putErr) => {
      if (putErr) {
        console.error('FastPut Error:', putErr);
        conn.end();
        process.exit(1);
      }
      console.log('✅ Uploaded popo-live.apk successfully!');

      conn.exec(`cp -f "${apkRemotePath}" "${apkOldRemotePath}" && chmod 644 "${apkRemotePath}" "${apkOldRemotePath}" && ls -lh /var/www/popo-live/apps/web/public/*.apk`, (execErr, stream) => {
        if (execErr) {
          console.error('Exec error:', execErr);
          conn.end();
          process.exit(1);
        }
        stream.on('data', d => process.stdout.write(d.toString()));
        stream.stderr.on('data', d => process.stderr.write(d.toString()));
        stream.on('close', () => {
          console.log('\n✅ APK update completed on VPS!');
          conn.end();
        });
      });
    });
  });
});

conn.on('error', (err) => {
  console.error('SSH Error:', err.message);
  process.exit(1);
});

conn.connect({
  host: '169.58.50.184',
  port: 22,
  username: 'root',
  password: 'Iftz@92071015',
  readyTimeout: 120000,
  keepaliveInterval: 10000,
});
