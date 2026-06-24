import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";

export const GET: APIRoute = async (context) => {
  const url = new URL(context.request.url);
  const q = url.searchParams.get("q")?.trim();
  
  const cloudflareEnv = env || {};
  const GIPHY_API_KEY = cloudflareEnv.GIPHY_API_KEY || "dc6zaTOxFJmzC"; // Fallback to test key if not set
  const kv = cloudflareEnv["prod-web-porto"] as any; // Cast as KVNamespace

  // Diagnostics for wrangler tail
  console.log(`[STIKER PROXY] Request Query: "${q || "(trending)"}"`);
  console.log(`[STIKER PROXY] GIPHY_API_KEY status: ${GIPHY_API_KEY === "dc6zaTOxFJmzC" ? "USING PUBLIC DEFAULT TEST KEY (often blocked/403)" : `KEY DETECTED: "${GIPHY_API_KEY.substring(0, 4)}..."`}`);
  console.log(`[STIKER PROXY] KV Namespace: ${kv ? "ACTIVE (prod-web-porto)" : "INACTIVE"}`);

  // Curated Fallback stickers in case Giphy fails or key is missing
  const CURATED_STICKERS = [
    { id: "rocket", title: "Rocket", url: "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@main/Emojis/Travel%20and%20Places/Rocket.png" },
    { id: "fire", title: "Fire", url: "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@main/Emojis/Activities/Fire.png" },
    { id: "party", title: "Party", url: "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@main/Emojis/Activities/Party%20Popper.png" },
    { id: "sunglasses", title: "Sunglasses", url: "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@main/Emojis/Smilies/Smiling%20Face%20with%20Sunglasses.png" },
    { id: "clapping", title: "Clapping", url: "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@main/Emojis/People%20body/Clapping%20Hands.png" },
    { id: "heart", title: "Heart", url: "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@main/Emojis/Smilies/Heart%20with%20Arrow.png" },
    { id: "laughing", title: "Laughing", url: "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@main/Emojis/Smilies/Rolling%20on%20the%20Floor%20Laughing.png" },
    { id: "eyes", title: "Eyes", url: "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@main/Emojis/People%20body/Eyes.png" },
    { id: "sparkles", title: "Sparkles", url: "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@main/Emojis/Special%20Characters/Sparkles.png" },
    { id: "thinking", title: "Thinking", url: "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@main/Emojis/Smilies/Thinking%20Face.png" },
    { id: "explode", title: "Exploding", url: "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@main/Emojis/Smilies/Exploding%20Head.png" },
    { id: "hands", title: "Raised Hands", url: "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@main/Emojis/People%20body/Raised%20Hands.png" },
  ];

  try {
    if (!q) {
      // 1. Pre-fetched / Caching Trending Feed
      let cachedTrending = null;
      if (kv) {
        cachedTrending = await kv.get("giphy_trending");
      }

      if (cachedTrending) {
        console.log("[STIKER PROXY] Trending Cache HIT");
        return new Response(cachedTrending, {
          status: 200,
          headers: { "Content-Type": "application/json" }
        });
      }

      // Fetch from Giphy trending
      console.log("[STIKER PROXY] Trending Cache MISS. Fetching from Giphy...");
      const giphyUrl = `https://api.giphy.com/v1/stickers/trending?api_key=${GIPHY_API_KEY}&limit=15`;
      const res = await fetch(giphyUrl);
      
      if (!res.ok) {
        console.error(`[STIKER PROXY] Giphy Trending API Error: ${res.status} ${res.statusText}`);
        throw new Error("Giphy API error status " + res.status);
      }
      
      const json: any = await res.json();
      const mapped = json.data.map((item: any) => ({
        id: item.id,
        title: item.title,
        url: item.images.fixed_width.url
      }));

      const responseBody = JSON.stringify(mapped);

      // Cache it for 1 hour (3600 seconds)
      if (kv) {
        await kv.put("giphy_trending", responseBody, { expirationTtl: 3600 });
      }

      return new Response(responseBody, {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    } else {
      // 2. Caching Search Queries
      const cacheKey = `giphy_search:${q.toLowerCase().trim()}`;
      let cachedSearch = null;
      if (kv) {
        cachedSearch = await kv.get(cacheKey);
      }

      if (cachedSearch) {
        console.log(`[STIKER PROXY] Search Cache HIT for: "${q.toLowerCase()}"`);
        return new Response(cachedSearch, {
          status: 200,
          headers: { "Content-Type": "application/json" }
        });
      }

      // Fetch from Giphy search
      console.log(`[STIKER PROXY] Search Cache MISS. Fetching from Giphy for: "${q}"...`);
      const giphyUrl = `https://api.giphy.com/v1/stickers/search?q=${encodeURIComponent(q)}&api_key=${GIPHY_API_KEY}&limit=15`;
      const res = await fetch(giphyUrl);

      if (!res.ok) {
        console.error(`[STIKER PROXY] Giphy Search API Error: ${res.status} ${res.statusText}`);
        throw new Error("Giphy API error status " + res.status);
      }

      const json: any = await res.json();
      const mapped = json.data.map((item: any) => ({
        id: item.id,
        title: item.title,
        url: item.images.fixed_width.url
      }));

      const responseBody = JSON.stringify(mapped);

      // Cache it for 24 hours (86400 seconds)
      if (kv) {
        await kv.put(cacheKey, responseBody, { expirationTtl: 86400 });
      }

      return new Response(responseBody, {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    }
  } catch (err) {
    console.error("API Stickers fetch failed, serving Fluent Emojis fallback:", err);
    
    // In case of error (rate limit, key suspend, invalid response), fallback to local Fluent Emojis
    let fallbackResult = CURATED_STICKERS;
    if (q) {
      fallbackResult = CURATED_STICKERS.filter(s =>
        s.title.toLowerCase().includes(q.toLowerCase())
      );
    }
    
    return new Response(JSON.stringify(fallbackResult), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  }
};
