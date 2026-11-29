import 'dotenv/config';
import { PopoWebSocketServer } from './websocket/wsServer';

const port = parseInt(process.env.WS_PORT || process.env.PORT || '4001', 10);
console.log(`[Popo Live API] Starting WebSocket Server on port ${port}...`);
const wsServer = new PopoWebSocketServer({ port });
console.log(`[Popo Live API] WebSocket Server listening on port ${port}`);

export { wsServer };
export * from './websocket';

