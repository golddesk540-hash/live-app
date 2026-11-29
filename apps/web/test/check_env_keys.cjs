const fs = require('fs');
const content = fs.readFileSync('/var/www/popo-live/apps/web/.env.local', 'utf-8');
const lines = content.split('\n');
const keys = lines.map(l => l.trim().split('=')[0]).filter(k => k && !k.startsWith('#'));
console.log('Env keys:', keys);
