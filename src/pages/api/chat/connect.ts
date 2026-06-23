import type { APIRoute } from "astro";
import { getSession } from "auth-astro/server";
import { env } from "cloudflare:workers";

export const GET: APIRoute = async (context) => {
  const request = context.request;
  
  // Ambil session user
  const session = await getSession(request);
  if (!session || !session.user) {
    return new Response("Unauthorized", { status: 401 });
  }

  if (!env.CHAT_DO) {
    return new Response("Durable Object binding CHAT_DO not found", { status: 500 });
  }

  // Gunakan ID konstan 'global_lobby' agar seluruh user masuk ke ruang DO yang sama
  const doId = env.CHAT_DO.idFromName("global_lobby");
  const doStub = env.CHAT_DO.get(doId);

  // Teruskan request upgrade WebSocket ke Durable Object
  return doStub.fetch(request);
};
