import { handle } from '@astrojs/cloudflare/handler';
import { RealtimeChatDO } from './db/RealtimeChatDO';

export { RealtimeChatDO };

export default {
  async fetch(request, env, ctx) {
    return handle(request, env, ctx);
  }
} satisfies ExportedHandler<Env>;
