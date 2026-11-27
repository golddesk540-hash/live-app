const { Client } = require('../apps/web/node_modules/ssh2');
const conn = new Client();
conn.on('ready', () => {
  const nginxConf = `server {
    server_name kigolive.com www.kigolive.com 169.58.50.184 _;

    client_max_body_size 500M;

    location = /popolive.apk {
        alias /var/www/popo-live/apps/web/public/popolive.apk;
        add_header Content-Type application/vnd.android.package-archive;
        add_header Content-Disposition 'attachment; filename="popolive.apk"';
    }

    location = /popo-live.apk {
        alias /var/www/popo-live/apps/web/public/popo-live.apk;
        add_header Content-Type application/vnd.android.package-archive;
        add_header Content-Disposition 'attachment; filename="popo-live.apk"';
    }

    location / {
        proxy_pass http://127.0.0.1:3005;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    listen [::]:443 ssl ipv6only=on;
    listen 443 ssl;
    ssl_certificate /etc/letsencrypt/live/kigolive.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/kigolive.com/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;
}

server {
    if ($host = www.kigolive.com) {
        return 301 https://$host$request_uri;
    }
    if ($host = kigolive.com) {
        return 301 https://$host$request_uri;
    }
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name kigolive.com www.kigolive.com 169.58.50.184 _;
    return 404;
}
`;

  conn.sftp((err, sftp) => {
    if (err) throw err;
    const stream = sftp.createWriteStream('/etc/nginx/sites-available/00-popolive');
    stream.write(nginxConf);
    stream.end(() => {
      conn.exec('nginx -t && systemctl reload nginx', (execErr, execStream) => {
        if (execErr) throw execErr;
        execStream.on('data', d => process.stdout.write(d.toString()));
        execStream.stderr.on('data', d => process.stderr.write(d.toString()));
        execStream.on('close', () => {
          console.log('✅ Nginx updated and reloaded with both APK endpoints!');
          conn.end();
        });
      });
    });
  });
}).connect({
  host: '169.58.50.184',
  port: 22,
  username: 'root',
  password: 'Iftz@92071015'
});
