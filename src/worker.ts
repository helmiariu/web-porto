import { handle } from '@astrojs/cloudflare/handler';
import { ChatLobbyDO } from './db/RealtimeChatDO';
import { setCfEnv } from './lib/cloudflare';

export { ChatLobbyDO };
export const LobbyChatDO = ChatLobbyDO;

interface Env {
  CHAT_DO: DurableObjectNamespace;
  DB: D1Database;
  SESSION: KVNamespace;
  GALLERY_BUCKET: R2Bucket;
  CHAT_LIMITS: KVNamespace;
  AI: any;
  "prod-web-porto": KVNamespace;
}

export default {
  async fetch(request, env, ctx) {
    // Suntikkan env Cloudflare agar tersedia untuk seluruh aplikasi
    setCfEnv(env);
    return handle(request, env, ctx);
  }
} satisfies ExportedHandler<Env>;
