import { handle } from '@astrojs/cloudflare/handler';
import { ChatLobbyDO } from './db/RealtimeChatDO';

export { ChatLobbyDO };
export const LobbyChatDO = ChatLobbyDO;

export default {
  async fetch(request, env, ctx) {
    return handle(request, env, ctx);
  }
} satisfies ExportedHandler<Env>;
