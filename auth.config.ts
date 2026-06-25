// auth.config.ts
import GitHub from "@auth/core/providers/github";
import Google from "@auth/core/providers/google";
import { D1Adapter } from "@auth/d1-adapter";
import { defineConfig } from "auth-astro";
import { getDB, getCfEnv } from "./src/lib/cloudflare";

let db: any = null;
let cfEnv: any = {};
try {
  db = getDB();
  cfEnv = getCfEnv() || {};
} catch (e) {
  // Fallback aman untuk environment non-Cloudflare (seperti Node dev lokal)
  console.warn("Cloudflare environment bindings not available. Using process/import.meta.env fallbacks.");
}

export default defineConfig({
    adapter: db ? D1Adapter(db) : undefined,
    session: {
        strategy: "jwt",
        maxAge: 30 * 24 * 60 * 60, // 30 hari
    },
    providers: [
        GitHub({
            clientId: cfEnv.GITHUB_CLIENT_ID || import.meta.env.GITHUB_CLIENT_ID,
            clientSecret: cfEnv.GITHUB_CLIENT_SECRET || import.meta.env.GITHUB_CLIENT_SECRET,
            allowDangerousEmailAccountLinking: true,
        }),
        Google({
            clientId: cfEnv.GOOGLE_CLIENT_ID || import.meta.env.GOOGLE_CLIENT_ID,
            clientSecret: cfEnv.GOOGLE_CLIENT_SECRET || import.meta.env.GOOGLE_CLIENT_SECRET,
            allowDangerousEmailAccountLinking: true,
        }),
    ],
    events: {
        async signIn({ user, account, profile }: any) {
            try {
                console.log(`[AUTH SIGNIN EVENT] Provider: ${account?.provider}, Email: ${user.email}`);

                // 1. Catat aktivitas masuk pengguna
                const { logActivity } = await import("./src/lib/activity");
                const identity = user.name || user.email || "Seseorang";
                await logActivity("user_login", `${identity} berhasil masuk (login)`);

                // 2. Sinkronisasikan nama & avatar terbaru dari provider ke database D1
                if (db && user.email) {
                    const { drizzle } = await import("drizzle-orm/d1");
                    const { eq } = await import("drizzle-orm");
                    const { users } = await import("./src/db/schema");

                    let targetName = user.name;
                    let targetImage = user.image;

                    if (account?.provider === "google" && profile) {
                        targetName = profile.name || targetName;
                        targetImage = profile.picture || targetImage;
                    } else if (account?.provider === "github" && profile) {
                        targetName = profile.name || profile.login || targetName;
                        targetImage = profile.avatar_url || targetImage;
                    }

                    const drizzleDb = drizzle(db);
                    await drizzleDb
                        .update(users)
                        .set({
                            name: targetName,
                            image: targetImage,
                        })
                        .where(eq(users.email, user.email));

                    console.log(`[AUTH SINKRONISASI] Sukses memperbarui profil D1 untuk: ${user.email} (Nama: ${targetName}, Avatar: ${targetImage})`);
                }
            } catch (e) {
                console.error("Gagal mencatat log signIn atau update profile:", e);
            }
        }
    },
    callbacks: {
        async jwt({ token, account }) {
            if (account) {
                token.provider = account.provider; // "google" atau "github"
            }
            return token;
        },
        async session({ session, token }: any) {
            if (session?.user) {
                session.user.provider = token.provider;
            }
            return session;
        }
    },
    secret: cfEnv.AUTH_SECRET || import.meta.env.AUTH_SECRET,
    trustHost: true,
});