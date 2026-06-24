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

export class ChatLobbyDO {
  state: DurableObjectState;
  env: any;
  db: ReturnType<typeof drizzle>;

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
        // Pengecekan Verified Badge khusus email Helmi Ari
        const isHelmi = userEmail === "helmiarimbawa46@gmail.com";
        const finalName = isHelmi ? "Helmi Ari" : userName;
        
        ws.serializeAttachment({
          userId,
          userName: finalName,
          userEmail,
          userImage,
          onlineAt: Date.now(),
        });
        
        // Pancing pengiriman daftar online terbaru ke semua orang
        this.broadcastPresence();
      }
      else if (payload.action === "message") {
        const { id, userId, userName, userEmail, userImage, role, content, replyToId, replyToName, replyToContent } = payload;

        // Pengecekan Verified Badge khusus email Helmi Ari
        const isHelmi = userEmail === "helmiarimbawa46@gmail.com";
        const finalName = isHelmi ? "Helmi Ari" : userName;
        const finalRole = isHelmi ? "admin" : role;

        const newMsg = {
          id,
          userId,
          userName: finalName,
          userEmail,
          userImage,
          role: finalRole,
          content,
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

        // Validasi pengirim pesan asli atau admin
        const [existing] = await this.db.select().from(doMessages).where(eq(doMessages.id, id)).limit(1);
        if (existing && (existing.userEmail === userEmail || userEmail === "helmiarimbawa46@gmail.com")) {
          await this.db.update(doMessages).set({ content }).where(eq(doMessages.id, id));
          this.broadcast({ type: "edit", data: { id, content } });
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
        
        // Pengecekan Verified Badge khusus email Helmi Ari
        const finalName = userName === "Helmi Arimbawa" ? "Helmi Ari" : userName;
        
        this.broadcastExcept(ws, {
          type: "typing",
          data: { userId, userName: finalName, isTyping }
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
