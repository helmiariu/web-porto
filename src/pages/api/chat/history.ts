import type { APIRoute } from "astro";

export const GET: APIRoute = async (context) => {
  const runtime = context.locals.runtime;
  if (!runtime || !runtime.env || !runtime.env.CHAT_DO) {
    return new Response(JSON.stringify({ messages: [] }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  }

  const env = runtime.env;
  const doId = env.CHAT_DO.idFromName("global_lobby");
  const doStub = env.CHAT_DO.get(doId);

  try {
    // Ambil riwayat chat via internal HTTP request ke Durable Object
    const response = await doStub.fetch(new Request("https://chat-do/history"));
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
