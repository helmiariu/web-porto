import type { APIRoute } from "astro";
import { getSession } from "auth-astro/server";
import { drizzle } from "drizzle-orm/d1";
import { eq, inArray } from "drizzle-orm";
import { getDB } from "@lib/cloudflare";
import { aiChatMessages, users } from "../../../db/schema";

export const DELETE: APIRoute = async (context) => {
    const request = context.request;

    // 1. Otentikasi & Verifikasi Role Admin (Sama seperti chat-logs.astro)
    let email = request.headers.get("Cf-Access-Authenticated-User-Email");
    const isLocalhost =
        new URL(request.url).hostname === "localhost" ||
        new URL(request.url).hostname === "127.0.0.1";

    if (isLocalhost && !email) {
        const session = await getSession(request);
        email = session?.user?.email || "admin@example.com";
    }

    if (!email) {
        return new Response(JSON.stringify({ error: "Unauthorized: Diperlukan login." }), {
            status: 401,
            headers: { "Content-Type": "application/json" },
        });
    }

    const rawDb = getDB();
    const db = drizzle(rawDb);
    let isAdmin = false;

    try {
        const adminUser = await db
            .select({ role: users.role })
            .from(users)
            .where(eq(users.email, email))
            .limit(1);

        isAdmin = adminUser && adminUser.length > 0 && adminUser[0].role === "admin";

        if (!isAdmin && isLocalhost) {
            console.warn(`⚠️ API Fallback: Menyetujui akses admin lokal untuk ${email}`);
            isAdmin = true;
        }
    } catch (dbError) {
        console.error("⚠️ Gagal memverifikasi status admin:", dbError);
        if (isLocalhost) {
            isAdmin = true;
        }
    }

    if (!isAdmin) {
        return new Response(JSON.stringify({ error: "Forbidden: Hanya admin yang diizinkan." }), {
            status: 403,
            headers: { "Content-Type": "application/json" },
        });
    }

    // 2. Parse request payload
    try {
        const body = await request.json() as { sessionIds?: string[] };
        const sessionIds = body.sessionIds;

        if (!sessionIds || !Array.isArray(sessionIds)) {
            return new Response(JSON.stringify({ error: "Format request tidak valid. sessionIds harus bertipe array." }), {
                status: 400,
                headers: { "Content-Type": "application/json" },
            });
        }

        if (sessionIds.length === 0) {
            return new Response(JSON.stringify({ success: true, count: 0 }), {
                status: 200,
                headers: { "Content-Type": "application/json" },
            });
        }

        // 3. Lakukan hard delete di database D1
        const result = await db
            .delete(aiChatMessages)
            .where(inArray(aiChatMessages.sessionId, sessionIds));

        // Catat aktivitas penghapusan log
        try {
            const { logActivity } = await import("../../../lib/activity");
            await logActivity(
                "admin_delete_chats", 
                `Admin (${email}) menghapus secara permanen ${sessionIds.length} sesi chat AI.`
            );
        } catch (actErr) {
            console.error("Gagal mencatat aktivitas penghapusan chat:", actErr);
        }

        return new Response(JSON.stringify({ success: true, count: sessionIds.length }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
        });

    } catch (error: any) {
        console.error("🔥 Gagal menghapus sesi chat:", error);
        return new Response(
            JSON.stringify({ error: "Internal Server Error", details: error.message }),
            {
                status: 500,
                headers: { "Content-Type": "application/json" },
            }
        );
    }
};
