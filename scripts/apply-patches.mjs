#!/usr/bin/env node
/**
 * apply-patches.mjs
 *
 * Script postinstall untuk apply patches ke node_modules.
 * Digunakan karena patch-package tidak support bun.lock.
 *
 * Cara kerja: tulis ulang seluruh file dengan versi yang sudah di-patch,
 * agar tidak ada risiko file terpotong atau patch parsial.
 */

import { writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = process.cwd();

// ============================================================
// PATCH 1: auth-astro/server.ts
// Mengganti import set-cookie-parser (CJS) dengan inline ESM
// agar kompatibel dengan Cloudflare Workers sandbox.
// Referensi: https://github.com/nowaythatworked/auth-astro
// ============================================================
function patchAuthAstro() {
  const filePath = resolve(ROOT, 'node_modules/auth-astro/server.ts');

  if (!existsSync(filePath)) {
    console.warn('[patch] ⚠ auth-astro/server.ts not found, skipping.');
    return;
  }

  // Tulis ulang seluruh file dengan versi yang sudah di-patch.
  // Ini lebih aman daripada string replace karena tidak bergantung pada
  // konten file yang ada (yang bisa rusak/terpotong).
  const patchedContent = `/**
 * > **caution**
 * > \`auth-astro\` is currently experimental. Be aware of breaking changes between versions.
 *
 *
 * Astro Auth is the unofficial Astro integration for Auth.js.
 * It provides a simple way to add authentication to your Astro site in a few lines of code.
 *
 * ## Installation
 *
 * \`auth-astro\` requires building your site in \`server\` mode with a platform adaper like \`@astrojs/node\`.
 * \`\`\`js
 * // astro.config.mjs
 * export default defineConfig({
 *   output: "server",
 *   adapter: node({
 *     mode: 'standalone'
 *   })
 * });
 * \`\`\`
 *
 * \`\`\`bash npm2yarn2pnpm
 * npm install @auth/core @auth/astro
 * \`\`\`
 */
import { Auth } from '@auth/core'
import type { AuthAction, Session } from '@auth/core/types'
import type { APIContext } from 'astro'
// Inline ESM implementation of parseString to avoid CJS \`set-cookie-parser\`
// which causes "module is not defined" in Cloudflare Workers sandbox.
function parseString(cookieString: string, options: { decodeValues?: boolean } = {}): Record<string, any> {
\tif (!cookieString || typeof cookieString !== 'string') return {}
\tconst parts = cookieString.split(';').map((p) => p.trim())
\tconst [nameValue, ...attrs] = parts
\tconst eqIdx = nameValue.indexOf('=')
\tconst result: Record<string, any> = {
\t\tname: eqIdx < 0 ? nameValue : nameValue.slice(0, eqIdx),
\t\tvalue: eqIdx < 0 ? '' : nameValue.slice(eqIdx + 1),
\t}
\tfor (const attr of attrs) {
\t\tconst eqPos = attr.indexOf('=')
\t\tconst key = (eqPos < 0 ? attr : attr.slice(0, eqPos)).toLowerCase().trim()
\t\tconst val: any = eqPos < 0 ? true : attr.slice(eqPos + 1).trim()
\t\tif (key === 'expires') result.expires = new Date(val)
\t\telse if (key === 'max-age') result.maxAge = parseInt(val, 10)
\t\telse if (key === 'domain') result.domain = val
\t\telse if (key === 'path') result.path = val
\t\telse if (key === 'secure') result.secure = true
\t\telse if (key === 'httponly') result.httpOnly = true
\t\telse if (key === 'samesite') result.sameSite = val
\t}
\tif (options.decodeValues !== false) {
\t\ttry { result.value = decodeURIComponent(result.value) } catch {}
\t}
\treturn result
}
import authConfig from 'auth:config'

const actions: AuthAction[] = [
\t'providers',
\t'session',
\t'csrf',
\t'signin',
\t'signout',
\t'callback',
\t'verify-request',
\t'error',
]

function AstroAuthHandler(prefix: string, options = authConfig) {
\treturn async ({ cookies, request }: APIContext) => {
\t\tconst url = new URL(request.url)
\t\tconst action = url.pathname.slice(prefix.length + 1).split('/')[0] as AuthAction

\t\tif (!actions.includes(action) || !url.pathname.startsWith(prefix + '/')) return

\t\tconst res = await Auth(request, options)
\t\tif (['callback', 'signin', 'signout'].includes(action)) {
\t\t\t// Properly handle multiple Set-Cookie headers (they can't be concatenated in one)
\t\t\tconst getSetCookie = res.headers.getSetCookie()
\t\t\tif (getSetCookie.length > 0) {
\t\t\t\tgetSetCookie.forEach((cookie) => {
\t\t\t\t\tconst { name, value, ...options } = parseString(cookie)
\t\t\t\t\t// Astro's typings are more explicit than @types/set-cookie-parser for sameSite
\t\t\t\t\tcookies.set(name, value, options as Parameters<(typeof cookies)['set']>[2])
\t\t\t\t})
\t\t\t\tres.headers.delete('Set-Cookie')
\t\t\t}
\t\t}
\t\treturn res
\t}
}

/**
 * Creates a set of Astro endpoints for authentication.
 *
 * @example
 * \`\`\`ts
 * export const { GET, POST } = AstroAuth({
 *   providers: [
 *     GitHub({
 *       clientId: process.env.GITHUB_ID!,
 *       clientSecret: process.env.GITHUB_SECRET!,
 *     }),
 *   ],
 *   debug: false,
 * })
 * \`\`\`
 * @param config The configuration for authentication providers and other options.
 * @returns An object with \`GET\` and \`POST\` methods that can be exported in an Astro endpoint.
 */
export function AstroAuth(options = authConfig) {
\t// @ts-ignore
\tconst { AUTH_SECRET, AUTH_TRUST_HOST, VERCEL, NODE_ENV } = import.meta.env

\toptions.secret ??= AUTH_SECRET
\toptions.trustHost ??= !!(AUTH_TRUST_HOST ?? VERCEL ?? NODE_ENV !== 'production')

\tconst { prefix = '/api/auth', ...authOptions } = options

\tconst handler = AstroAuthHandler(prefix, authOptions)
\treturn {
\t\tasync GET(context: APIContext) {
\t\t\treturn await handler(context)
\t\t},
\t\tasync POST(context: APIContext) {
\t\t\treturn await handler(context)
\t\t},
\t}
}

/**
 * Fetches the current session.
 * @param req The request object.
 * @returns The current session, or \`null\` if there is no session.
 */
export async function getSession(req: Request, options = authConfig): Promise<Session | null> {
\t// @ts-ignore
\toptions.secret ??= import.meta.env.AUTH_SECRET
\toptions.trustHost ??= true

\tconst url = new URL(\`\${options.prefix}/session\`, req.url)
\tconst response = await Auth(new Request(url, { headers: req.headers }), options)
\tconst { status = 200 } = response

\tconst data = await response.json()

\tif (!data || !Object.keys(data).length) return null
\tif (status === 200) return data
\tthrow new Error(data.message)
}
`;

  writeFileSync(filePath, patchedContent, 'utf-8');
  console.log('[patch] ✅ auth-astro/server.ts patched successfully.');
}

// Jalankan semua patches
patchAuthAstro();
