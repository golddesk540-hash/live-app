const { Client } = require('../apps/web/node_modules/ssh2');
const conn = new Client();
conn.on('ready', () => {
  conn.exec('free -m && ps aux --sort=-%mem | head -n 10', (err, stream) => {
    if (err) throw err;
    stream.on('data', d => process.stdout.write(d.toString()));
    stream.on('close', () => { conn.end(); process.exit(0); });
  });
}).on('error', err => {
  console.error(err);
  process.exit(1);
}).connect({
  host: '169.58.50.184',
  port: 22,
  username: 'root',
  password: 'Iftz@92071015',
  readyTimeout: 10000
});
