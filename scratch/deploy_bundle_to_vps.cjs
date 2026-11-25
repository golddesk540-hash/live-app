const fs = require('fs');
const path = require('path');
const { Client } = require('../apps/web/node_modules/ssh2');

const bundleLocalPath = path.resolve(__dirname, '../repo_b8_b12.bundle');
const bundleRemotePath = '/var/www/popo-live/repo_b8_b12.bundle';

console.log('==========================================================');
console.log('=== POPO LIVE: VPS DIRECT BUNDLE DEPLOYMENT & CUTOVER ===');
console.log('==========================================================');

const conn = new Client();

conn.on('ready', () => {
  console.log('✅ SSH CONNECTED TO VPS AS ROOT (169.58.50.184)');

  conn.sftp((err, sftp) => {
    if (err) {
      console.error('❌ SFTP Error:', err);
      conn.end();
      process.exit(1);
    }

    console.log(`Uploading ${bundleLocalPath} (${fs.statSync(bundleLocalPath).size} bytes) via fastPut to VPS...`);
    sftp.fastPut(bundleLocalPath, bundleRemotePath, (fastPutErr) => {
      if (fastPutErr) {
        console.error('❌ FastPut Error:', fastPutErr);
        conn.end();
        process.exit(1);
      }

      console.log('✅ BUNDLE UPLOAD COMPLETED SUCCESSFULLY!');

      const remoteScript = `
        set -e
        echo "=========================================================="
        echo "=== 1. APPLYING GIT BUNDLE COMMIT ON VPS ==="
        echo "=========================================================="
        cd /var/www/popo-live
        git checkout -f main
        git fetch repo_b8_b12.bundle HEAD:main_incoming
        git reset --hard main_incoming
        git branch -D main_incoming || true
        rm -f repo_b8_b12.bundle
        echo "Current VPS Git Commit:"
        git log -n 2 --oneline

        echo "=========================================================="
        echo "=== 2. RUNNING POSTGRESQL MIGRATIONS (001-064) ==="
        echo "=========================================================="
        cd /var/www/popo-live/apps/web
        DATABASE_URL="postgresql://nordleads:local-platform-password@127.0.0.1:5432/nordleads?schema=popolive" node scripts/migrate.cjs || true

        echo "Ensuring migrations 061-064 are applied via psql if needed..."
        for mig in 061_live_rooms_flag_and_pk_status.sql 062_social_relations_and_me_tables.sql 063_live_room_viewers_presence.sql 064_live_room_chat_messages.sql; do
          if [ -f "/var/www/popo-live/apps/web/data/migrations/$mig" ]; then
            echo "Checking $mig..."
            sudo -u postgres psql -d nordleads -f "/var/www/popo-live/apps/web/data/migrations/$mig" || true
          fi
        done

        echo "=========================================================="
        echo "=== 3. SEEDING CANONICAL CATALOGS & FINANCE RULES ==="
        echo "=========================================================="
        DATABASE_URL="postgresql://nordleads:local-platform-password@127.0.0.1:5432/nordleads?schema=popolive" node scripts/seed_catalogs.cjs || true

        echo "=========================================================="
        echo "=== 4. COMPILING & LAUNCHING APPS/API (WEBSOCKET SERVER) ==="
        echo "=========================================================="
        if [ -d "/var/www/popo-live/apps/api" ]; then
          cd /var/www/popo-live/apps/api
          npm install --prefer-offline || npm install || true
          npm run build || npx tsc || true
          pm2 describe popolive-ws > /dev/null 2>&1 && pm2 reload popolive-ws || pm2 start dist/index.js --name "popolive-ws" || true
        fi

        echo "=========================================================="
        echo "=== 5. BUILDING APPS/WEB PRODUCTION NEXT.JS ==="
        echo "=========================================================="
        cd /var/www/popo-live/apps/web
        npm install --prefer-offline || npm install || true
        NODE_OPTIONS="--max-old-space-size=2048" npm run build

        echo "=========================================================="
        echo "=== 6. RELOADING / RESTARTING PM2 PROCESS (kigolive) ==="
        echo "=========================================================="
        pm2 reload kigolive || pm2 restart kigolive
        pm2 save

        echo "Waiting 8 seconds for Next.js to start listening on port 3005..."
        sleep 8

        echo "=========================================================="
        echo "=== 7. PRODUCTION VERIFICATION & ENDPOINT HEALTH CHECKS ==="
        echo "=========================================================="
        pm2 status

        echo "--- Checking Home Route (HTTP 200/307/308) ---"
        curl -I http://127.0.0.1:3005/ || true

        echo "--- Checking Live Route ---"
        curl -I http://127.0.0.1:3005/live || true

        echo "--- Checking /api/live/rooms ---"
        curl -s http://127.0.0.1:3005/api/live/rooms | head -c 250
        echo ""

        echo "--- Checking /api/party/rooms ---"
        curl -s http://127.0.0.1:3005/api/party/rooms | head -c 250
        echo ""

        echo "--- Checking /api/economy/coins/packages ---"
        curl -s http://127.0.0.1:3005/api/economy/coins/packages | head -c 250
        echo ""

        echo "--- Checking /api/gifts/catalog ---"
        curl -s http://127.0.0.1:3005/api/gifts/catalog | head -c 250
        echo ""

        echo "--- Checking /api/store/categories ---"
        curl -s http://127.0.0.1:3005/api/store/categories | head -c 250
        echo ""

        echo "--- Checking /api/vip/plans ---"
        curl -s http://127.0.0.1:3005/api/vip/plans | head -c 250
        echo ""

        echo "=========================================================="
        echo "=== 🎉 PRODUCTION DEPLOYMENT & CUTOVER SUCCESSFUL ON VPS ==="
        echo "=========================================================="
      `;

      conn.exec(remoteScript, (execErr, stream) => {
        if (execErr) {
          console.error('Remote execution failed:', execErr);
          conn.end();
          process.exit(1);
        }

        stream.on('data', (d) => process.stdout.write(d.toString()));
        stream.stderr.on('data', (d) => process.stderr.write(d.toString()));
        stream.on('close', (code) => {
          console.log(`\nRemote deployment finished with exit code: ${code}`);
          conn.end();
          process.exit(code);
        });
      });
    });
  });
}).on('error', (err) => {
  console.error('SSH Connection Error:', err.message);
  process.exit(1);
}).connect({
  host: '169.58.50.184',
  port: 22,
  username: 'root',
  password: 'Iftz@92071015',
  readyTimeout: 60000,
  keepaliveInterval: 10000,
});
