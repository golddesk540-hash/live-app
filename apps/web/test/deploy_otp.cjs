const { Client } = require('ssh2');
const fs = require('fs');

const conn = new Client();
conn.on('ready', () => {
  conn.sftp((err, sftp) => {
    if (err) throw err;

    const srcTs = fs.readFileSync('apps/api/src/websocket/wsServer.ts');
    const distJs = fs.readFileSync('apps/api/dist/websocket/wsServer.js');
    const stagEnv = fs.readFileSync('apps/web/.env.staging');

    sftp.writeFile('/var/www/popo-live/apps/api/src/websocket/wsServer.ts', srcTs, (e1) => {
      if (e1) throw e1;
      console.log('✅ wsServer.ts uploaded to VPS');
      sftp.writeFile('/var/www/popo-live/apps/api/dist/websocket/wsServer.js', distJs, (e2) => {
        if (e2) throw e2;
        console.log('✅ wsServer.js uploaded to VPS');
        sftp.writeFile('/var/www/popo-live/apps/web/.env.staging', stagEnv, (e3) => {
          if (e3) throw e3;
          console.log('✅ .env.staging uploaded to VPS');

          const script = `
sed -i 's/USE_REAL_OTP=false/USE_REAL_OTP=true/g' /var/www/popo-live/apps/web/.env.local
grep -q LOCAL_SMS_GATEWAY_URL /var/www/popo-live/apps/web/.env.local || cat << 'EOF' >> /var/www/popo-live/apps/web/.env.local

USE_REAL_OTP=true
LOCAL_SMS_GATEWAY_URL=http://127.0.0.1:4001/api/sandbox/sms
LOCAL_SMS_API_KEY=popo_sms_sandbox_secret_key_2026
LOCAL_SMS_SENDER_ID=PopoLive
EOF
pm2 restart popolive-ws
pm2 restart kigolive --update-env
`;
          conn.exec(script, (e4, stream) => {
            if (e4) throw e4;
            stream.on('data', d => process.stdout.write(d.toString()));
            stream.on('close', (code) => {
              console.log('✅ PM2 restarted with code:', code);
              conn.end();
            });
          });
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
});
