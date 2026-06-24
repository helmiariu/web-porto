import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";

export const GET: APIRoute = async (context) => {
  // 1. Ambil env (termasuk Durable Object binding) dari cloudflare:workers
  // 2. Cek apakah env dan CHAT_DO tersedia
  if (!env || !env.CHAT_DO) {
    return new Response(JSON.stringify({ messages: [] }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  }

  const doId = env.CHAT_DO.idFromName("global_lobby");
  const doStub = env.CHAT_DO.get(doId);

  const url = new URL(context.request.url);
  const before = url.searchParams.get("before");
  const limit = url.searchParams.get("limit") || "20";

  try {
    // Ambil riwayat chat via internal HTTP request ke Durable Object dengan parameter pagination
    let doUrl = `https://chat-do/history?limit=${limit}`;
    if (before) {
      doUrl += `&before=${before}`;
    }
    
    const response = await doStub.fetch(new Request(doUrl));
    const messages = await response.json();

    return new Response(JSON.stringify({ messages }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache, no-transform",
      }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message, messages: [] }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};