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
        async signIn({ user }) {
            try {
                const { logActivity } = await import("./src/lib/activity");
                const identity = user.name || user.email || "Seseorang";
                await logActivity("user_login", `${identity} berhasil masuk (login)`);
            } catch (e) {
                console.error("Gagal mencatat log signIn:", e);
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