import { drizzle } from "drizzle-orm/durable-sqlite";
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { eq, desc, lt } from "drizzle-orm";

// Deklarasi tabel untuk Drizzle ORM
export const doMessages = sqliteTable("messages", {
  id: text("id").primaryKey(),
  userId: text("userId").notNull(),
  userName: text("userName").notNull(),
  userEmail: text("userEmail").notNull(),
  userImage: text("userImage"),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: integer("createdAt").notNull(),
  replyToId: text("replyToId"),
  replyToName: text("replyToName"),
  replyToContent: text("replyToContent"),
});

function censorText(text: string): string {
  if (!text) return "";
  const badWords = [
    // Bahasa Indonesia
    "anjing", "bangsat", "kontol", "memek", "pepek", "ngentot", "ngewe", "jembut", 
    "peler", "pler", "asu", "bajingan", "bego", "tolol", "goblok", "jablay", 
    "lonte", "lonthe", "perek", "brengsek", "pantek", "pukimak", "pecun", "kampret",
    "cabo", "babi", "monyet", "tetek", "toket", "pentil",
    // English
    "fuck", "shit", "bitch", "asshole", "dick", "pussy", "cunt", "bastard", 
    "slut", "whore", "wanker", "motherfucker", "faggot", "nigga", "nigger", 
    "cocksucker"
  ];
  
  let censored = text;
  for (const word of badWords) {
    const pattern = new RegExp(
      word.split("").map(char => `${char}+`).join("[\\s\\W_]*"),
      "gi"
    );
    
    censored = censored.replace(pattern, (match) => {
      if (match.length <= 2) return "*".repeat(match.length);
      return match[0] + "*".repeat(match.length - 2) + match[match.length - 1];
    });
  }
  return censored;
}

export class ChatLobbyDO {
  state: DurableObjectState;
  env: any;
  db: ReturnType<typeof drizzle>;
  rateLimits = new Map<string, number[]>();

  constructor(state: DurableObjectState, env: any) {
    this.state = state;
    this.env = env;

    console.log("Durable Object init - state.storage.sql exists:", !!state.storage?.sql);

    // Inisialisasi/Auto-migrate tabel SQLite internal Durable Object
    state.blockConcurrencyWhile(async () => {
      if (state.storage?.sql) {
        await state.storage.sql.exec(`
          CREATE TABLE IF NOT EXISTS messages (
            id TEXT PRIMARY KEY,
            userId TEXT NOT NULL,
            userName TEXT NOT NULL,
            userEmail TEXT NOT NULL,
            userImage TEXT,
            role TEXT NOT NULL,
            content TEXT NOT NULL,
            createdAt INTEGER NOT NULL
          );
        `);
        await state.storage.sql.exec(`
          CREATE INDEX IF NOT EXISTS idx_messages_created ON messages(createdAt);
        `);

        // Auto-migration to add reply columns dynamically if not existing
        try {
          const tableInfo = await state.storage.sql.exec("PRAGMA table_info(messages);");
          const columns = Array.from(tableInfo).map((col: any) => col.name);
          if (!columns.includes("replyToId")) {
            await state.storage.sql.exec("ALTER TABLE messages ADD COLUMN replyToId TEXT;");
          }
          if (!columns.includes("replyToName")) {
            await state.storage.sql.exec("ALTER TABLE messages ADD COLUMN replyToName TEXT;");
          }
          if (!columns.includes("replyToContent")) {
            await state.storage.sql.exec("ALTER TABLE messages ADD COLUMN replyToContent TEXT;");
          }
        } catch (err) {
          console.error("Migration error:", err);
        }
      } else {
        console.error("CRITICAL: state.storage.sql is undefined! SQLite migration was not applied.");
      }
    });

    this.db = drizzle(state.storage);
  }

  async fetch(request: Request) {
    const url = new URL(request.url);

    // 1. Endpoint khusus untuk upgrade WebSocket (berdasarkan header Upgrade)
    if (request.headers.get("Upgrade")?.toLowerCase() === "websocket") {
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);

      // Terima WebSocket menggunakan Hibernation API
      this.state.acceptWebSocket(server);
      return new Response(null, { status: 101, webSocket: client });
    }

    // 2. Endpoint khusus untuk query HTTP riwayat chat (dengan pagination /before)
    if (url.pathname === "/history") {
      const before = url.searchParams.get("before");
      const limit = parseInt(url.searchParams.get("limit") || "20", 10);

      let query = this.db
        .select()
        .from(doMessages)
        .orderBy(desc(doMessages.createdAt))
        .limit(limit);

      if (before) {
        query = query.where(lt(doMessages.createdAt, parseInt(before, 10)));
      }

      const messages = await query;
      // Balik urutan agar kronologis dari yang terlama ke terbaru bagi klien
      return Response.json(messages.reverse());
    }

    return new Response("Not Found", { status: 404 });
  }

  // Helper untuk broadcast ke semua client terhubung
  broadcast(payload: any) {
    const str = JSON.stringify(payload);
    this.state.getWebSockets().forEach((client: WebSocket) => {
      try {
        client.send(str);
      } catch (err) {
        // Safe check
      }
    });
  }

  // Helper untuk broadcast ke semua client terhubung KECUALI satu client
  broadcastExcept(excludeWs: WebSocket, payload: any) {
    const str = JSON.stringify(payload);
    this.state.getWebSockets().forEach((client: WebSocket) => {
      if (client !== excludeWs) {
        try {
          client.send(str);
        } catch (err) {
          // Safe check
        }
      }
    });
  }

  // Kirim daftar pengguna online ke semua klien
  broadcastPresence() {
    const activeWs = this.state.getWebSockets();
    const uniqueUsers = new Map<string, any>();

    activeWs.forEach((client: WebSocket) => {
      try {
        const attachment = client.deserializeAttachment();
        if (attachment && attachment.userId) {
          uniqueUsers.set(attachment.userId, attachment);
        }
      } catch (err) {
        // Abaikan jika attachment kosong
      }
    });

    this.broadcast({
      type: "presence",
      data: {
        onlineCount: activeWs.length,
        onlineUsers: Array.from(uniqueUsers.values()),
      },
    });
  }

  // Handle pesan baru yang masuk melalui WebSocket
  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer) {
    try {
      const payload = JSON.parse(message as string);

      if (payload.action === "join") {
        const { userId, userName, userEmail, userImage } = payload;
        
        ws.serializeAttachment({
          userId,
          userName,
          userEmail,
          userImage,
          onlineAt: Date.now(),
        });
        
        // Pancing pengiriman daftar online terbaru ke semua orang
        this.broadcastPresence();

        // Broadcast pesan sistem masuk ke semua orang
        this.broadcast({
          type: "message",
          data: {
            id: `sys-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
            userId: "system",
            userName: "System",
            userEmail: "",
            userImage: "",
            role: "system",
            content: `${userName} joined the lobby 👋`,
            createdAt: Date.now(),
            replyToId: null,
            replyToName: null,
            replyToContent: null
          }
        });
      }
      else if (payload.action === "message") {
        const { id, userId, userName, userEmail, userImage, role, content, replyToId, replyToName, replyToContent } = payload;

        // Rate limiting: maks 5 pesan per 10 detik per email
        const now = Date.now();
        const windowMs = 10 * 1000;
        const maxMessages = 5;
        const userMsgs = this.rateLimits.get(userEmail) || [];
        const activeTimestamps = userMsgs.filter((t) => now - t < windowMs);

        if (activeTimestamps.length >= maxMessages) {
          ws.send(
            JSON.stringify({
              type: "error",
              message: "Kamu mengirim pesan terlalu cepat. Silakan tunggu beberapa detik.",
            })
          );
          return;
        }

        activeTimestamps.push(now);
        this.rateLimits.set(userEmail, activeTimestamps);

        // Pengecekan role admin khusus email Helmi Ari
        const isHelmi = userEmail === "helmiarimbawa46@gmail.com";
        const finalRole = isHelmi ? "admin" : role;

        // Censor/filter kata kasar
        const censoredContent = censorText(content);

        const newMsg = {
          id,
          userId,
          userName,
          userEmail,
          userImage,
          role: finalRole,
          content: censoredContent,
          createdAt: Date.now(),
          replyToId: replyToId || null,
          replyToName: replyToName || null,
          replyToContent: replyToContent || null,
        };

        // Simpan data pesan ke SQLite internal DO
        await this.db.insert(doMessages).values(newMsg);

        // Broadcast ke seluruh client yang sedang terhubung aktif
        this.broadcast({ type: "message", data: newMsg });
      }
      else if (payload.action === "edit") {
        const { id, content, userEmail } = payload;

        // Rate limiting untuk edit: maks 5 edit per 10 detik
        const now = Date.now();
        const windowMs = 10 * 1000;
        const maxEdits = 5;
        const userEdits = this.rateLimits.get(userEmail + "_edit") || [];
        const activeEdits = userEdits.filter((t) => now - t < windowMs);

        if (activeEdits.length >= maxEdits) {
          ws.send(
            JSON.stringify({
              type: "error",
              message: "Kamu mengedit pesan terlalu cepat. Silakan tunggu beberapa detik.",
            })
          );
          return;
        }

        activeEdits.push(now);
        this.rateLimits.set(userEmail + "_edit", activeEdits);

        // Validasi pengirim pesan asli atau admin
        const [existing] = await this.db.select().from(doMessages).where(eq(doMessages.id, id)).limit(1);
        if (existing && (existing.userEmail === userEmail || userEmail === "helmiarimbawa46@gmail.com")) {
          const censoredContent = censorText(content);
          await this.db.update(doMessages).set({ content: censoredContent }).where(eq(doMessages.id, id));
          this.broadcast({ type: "edit", data: { id, content: censoredContent } });
        }
      }
      else if (payload.action === "delete") {
        const { id, userEmail } = payload;

        // Validasi pengirim pesan asli atau admin (Hard Delete)
        const [existing] = await this.db.select().from(doMessages).where(eq(doMessages.id, id)).limit(1);
        if (existing && (existing.userEmail === userEmail || userEmail === "helmiarimbawa46@gmail.com")) {
          await this.db.delete(doMessages).where(eq(doMessages.id, id));
          this.broadcast({ type: "delete", data: { id } });
        }
      }
      else if (payload.action === "typing") {
        const { userId, userName, isTyping } = payload;
        
        this.broadcastExcept(ws, {
          type: "typing",
          data: { userId, userName, isTyping }
        });
      }
    } catch (e) {
      console.error("DO WebSocket error:", e);
    }
  }

  async webSocketClose(ws: WebSocket, code: number, reason: string, wasClean: boolean) {
    console.log(`WebSocket closed: code=${code}, reason=${reason}`);
    this.broadcastPresence();
  }

  async webSocketError(ws: WebSocket, error: any) {
    console.error("DO WebSocket error event:", error);
    this.broadcastPresence();
  }
}
