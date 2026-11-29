const { Client } = require('ssh2');
const fs = require('fs');

const conn = new Client();
conn.on('ready', () => {
  conn.sftp((err, sftp) => {
    if (err) throw err;

    const stagEnv = fs.readFileSync('apps/web/.env.staging');

    sftp.writeFile('/var/www/popo-live/apps/web/.env.staging', stagEnv, (e1) => {
      if (e1) throw e1;
      console.log('✅ .env.staging uploaded to VPS');

      const script = `
sed -i 's/USE_REAL_MEDIA=false/USE_REAL_MEDIA=true/g' /var/www/popo-live/apps/web/.env.local
sed -i 's/NEXT_PUBLIC_USE_REAL_MEDIA=false/NEXT_PUBLIC_USE_REAL_MEDIA=true/g' /var/www/popo-live/apps/web/.env.local
grep -q AGORA_APP_ID /var/www/popo-live/apps/web/.env.local || cat << 'EOF' >> /var/www/popo-live/apps/web/.env.local

# Agora RTC & Media Configuration
USE_REAL_MEDIA=true
NEXT_PUBLIC_USE_REAL_MEDIA=true
USE_REAL_PARTY_MEDIA=true
NEXT_PUBLIC_USE_REAL_PARTY_MEDIA=true
AGORA_APP_ID=970ca35de60c44645bbae8a215061401
NEXT_PUBLIC_AGORA_APP_ID=970ca35de60c44645bbae8a215061401
AGORA_APP_CERTIFICATE=5cfd2fd1755d40ecb729f7363db35981
MEDIA_WEBHOOK_SECRET=poppo-live-media-webhook-secret-2026
PARTY_WEBHOOK_SECRET=poppo-live-party-webhook-secret-2026
AGORA_WEBHOOK_SECRET=poppo-live-party-webhook-secret-2026
EOF

pm2 restart kigolive --update-env
pm2 restart popolive-ws --update-env
sleep 2
pm2 status
`;
      conn.exec(script, (e2, stream) => {
        if (e2) throw e2;
        stream.on('data', d => process.stdout.write(d.toString()));
        stream.stderr.on('data', d => process.stderr.write(d.toString()));
        stream.on('close', (code) => {
          console.log('✅ Staging VPS Agora & Media Config updated, exit code:', code);
          conn.end();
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
