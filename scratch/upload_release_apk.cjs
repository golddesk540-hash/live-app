const fs = require('fs');
const path = require('path');
const { Client } = require('../apps/web/node_modules/ssh2');

const apkLocalPath = path.resolve(__dirname, '../apps/mobile/build/app/outputs/flutter-apk/app-release.apk');
const apkRemotePath = '/var/www/popo-live/apps/web/public/popo-live.apk';
const apkOldRemotePath = '/var/www/popo-live/apps/web/public/popolive.apk';
const tempRemotePath = '/var/www/popo-live/apps/web/public/popo-live.apk.tmp';

const totalSize = fs.statSync(apkLocalPath).size;
console.log(`Local Release APK Size: ${(totalSize / (1024 * 1024)).toFixed(2)} MB (${totalSize} bytes)`);

const conn = new Client();

conn.on('ready', () => {
  console.log('✅ SSH connected to VPS 169.58.50.184');

  conn.sftp((err, sftp) => {
    if (err) {
      console.error('SFTP Error:', err);
      conn.end();
      process.exit(1);
    }

    sftp.stat(tempRemotePath, (statErr, stats) => {
      let offset = 0;
      if (!statErr && stats && stats.size && stats.size < totalSize) {
        offset = stats.size;
        console.log(`Resuming upload from byte offset: ${offset} (${(offset / (1024 * 1024)).toFixed(2)} MB)...`);
      } else {
        console.log('Starting fresh upload to temporary file...');
      }

      const readStream = fs.createReadStream(apkLocalPath, { start: offset, highWaterMark: 1024 * 1024 });
      const writeStream = sftp.createWriteStream(tempRemotePath, { flags: offset > 0 ? 'r+' : 'w', start: offset });

      let uploaded = offset;
      let lastLogged = Date.now();

      readStream.on('data', (chunk) => {
        uploaded += chunk.length;
        if (Date.now() - lastLogged > 3000) {
          lastLogged = Date.now();
          const percent = ((uploaded / totalSize) * 100).toFixed(1);
          console.log(`Progress: ${(uploaded / (1024 * 1024)).toFixed(2)} / ${(totalSize / (1024 * 1024)).toFixed(2)} MB (${percent}%)`);
        }
      });

      writeStream.on('close', () => {
        console.log(`✅ Upload complete! Total: ${(uploaded / (1024 * 1024)).toFixed(2)} MB`);
        
        const mvCmd = `mv -f "${tempRemotePath}" "${apkRemotePath}" && cp -f "${apkRemotePath}" "${apkOldRemotePath}" && chmod 644 "${apkRemotePath}" "${apkOldRemotePath}" && ls -lh /var/www/popo-live/apps/web/public/*.apk && md5sum /var/www/popo-live/apps/web/public/*.apk`;
        
        conn.exec(mvCmd, (execErr, stream) => {
          if (execErr) {
            console.error('Exec error:', execErr);
            conn.end();
            process.exit(1);
          }
          stream.on('data', d => process.stdout.write(d.toString()));
          stream.stderr.on('data', d => process.stderr.write(d.toString()));
          stream.on('close', () => {
            console.log('\n🎉 RELEASE APK ATOMICALLY DEPLOYED TO VPS!');
            conn.end();
          });
        });
      });

      writeStream.on('error', (wErr) => {
        console.error('WriteStream Error:', wErr);
        conn.end();
        process.exit(1);
      });

      readStream.pipe(writeStream);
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
  readyTimeout: 300000,
});
