const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { Client } = require('../apps/web/node_modules/ssh2');

const localPath = path.resolve(__dirname, '../apps/mobile/build/app/outputs/flutter-apk/app-release.apk');
const localSize = fs.statSync(localPath).size;
console.log('Calculating local MD5...');
const hash = crypto.createHash('md5');
const stream = fs.createReadStream(localPath);
stream.on('data', chunk => hash.update(chunk));
stream.on('end', () => {
  const localMd5 = hash.digest('hex');
  console.log('Local app-release.apk size:', localSize, 'MD5:', localMd5);

  const conn = new Client();
  conn.on('ready', () => {
    conn.exec('ls -l /var/www/popo-live/apps/web/public/*.apk; md5sum /var/www/popo-live/apps/web/public/*.apk', (err, proc) => {
      if (err) {
        console.error('Exec error:', err);
        conn.end();
        return;
      }
      let out = '';
      proc.on('data', d => out += d);
      proc.stderr.on('data', d => out += d);
      proc.on('close', () => {
        console.log('VPS Output:\n' + out);
        conn.end();
      });
    });
  });

  conn.on('error', err => {
    console.error('SSH Error:', err);
  });

  conn.connect({
    host: '169.58.50.184',
    port: 22,
    username: 'root',
    password: 'Iftz@92071015'
  });
});
