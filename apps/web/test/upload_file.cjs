const fs = require('fs');
const path = require('path');
const { Client } = require('ssh2');

const localPath = process.argv[2];
const remotePath = process.argv[3];

if (!localPath || !remotePath) {
  console.error('Usage: node upload_file.cjs <localPath> <remotePath>');
  process.exit(1);
}

const conn = new Client();
conn.on('ready', () => {
  conn.sftp((err, sftp) => {
    if (err) {
      console.error('SFTP error:', err);
      process.exit(1);
    }
    const localData = fs.readFileSync(localPath);
    const writeStream = sftp.createWriteStream(remotePath);
    writeStream.write(localData);
    writeStream.end(() => {
      console.log(`Successfully uploaded ${localPath} to ${remotePath}`);
      conn.end();
      process.exit(0);
    });
  });
}).on('error', (err) => {
  console.error('Connection error:', err);
  process.exit(1);
}).connect({
  host: '169.58.50.184',
  port: 22,
  username: 'root',
  password: process.env.SSH_PASSWORD || 'Iftz@92071015'
});
