const { Client } = require('../apps/web/node_modules/ssh2');
const conn = new Client();
conn.on('ready', () => {
  conn.exec('grep -rn 3005 /etc/nginx/ ; echo "--- PUBLIC ---" ; ls -la /var/www/popo-live/apps/web/public', (err, stream) => {
    if (err) throw err;
    stream.on('data', d => process.stdout.write(d));
    stream.on('close', () => conn.end());
  });
}).connect({
  host: '169.58.50.184',
  port: 22,
  username: 'root',
  password: 'Iftz@92071015'
});
