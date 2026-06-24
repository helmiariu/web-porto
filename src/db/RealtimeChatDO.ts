import { drizzle } from "drizzle-orm/durable-sqlite";
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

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

    // 2. Endpoint khusus untuk query HTTP riwayat chat
    if (url.pathname === "/history") {
      const messages = await this.db
        .select()
        .from(doMessages)
        .orderBy(doMessages.createdAt)
        .limit(100);
      return Response.json(messages);
    }

    return new Response("Not Found", { status: 404 });
  }

  // Handle pesan baru yang masuk melalui WebSocket
  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer) {
    try {
      const data = JSON.parse(message as string);
      const { id, userId, userName, userEmail, userImage, role, content } = data;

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
      };

      // Simpan data pesan ke SQLite internal DO
      await this.db.insert(doMessages).values(newMsg);

      // Broadcast ke seluruh client yang sedang terhubung aktif
      const broadcastPayload = JSON.stringify({ type: "message", data: newMsg });
      this.state.getWebSockets().forEach((client: WebSocket) => {
        client.send(broadcastPayload);
      });
    } catch (e) {
      console.error("DO WebSocket error:", e);
    }
  }

  async webSocketClose(ws: WebSocket, code: number, reason: string, wasClean: boolean) {
    console.log(`WebSocket closed: code=${code}, reason=${reason}`);
  }

  async webSocketError(ws: WebSocket, error: any) {
    console.error("DO WebSocket error event:", error);
  }
}
