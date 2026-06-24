/**
 * Pure ESM reimplementasi dari set-cookie-parser.
 * Menggantikan CJS package agar kompatibel dengan Cloudflare Workers sandbox.
 * auth-astro hanya butuh fungsi parseString dari package ini.
 */

/**
 * Parse a single Set-Cookie header string into an object.
 */
export function parseString(cookieString, options = {}) {
  if (!cookieString || typeof cookieString !== 'string') return {};
  
  const parts = cookieString.split(';').map(p => p.trim());
  const [nameValue, ...attrs] = parts;
  const eqIdx = nameValue.indexOf('=');
  
  const result = {
    name: eqIdx < 0 ? nameValue : nameValue.slice(0, eqIdx),
    value: eqIdx < 0 ? '' : nameValue.slice(eqIdx + 1),
  };
  
  for (const attr of attrs) {
    const eqPos = attr.indexOf('=');
    const key = (eqPos < 0 ? attr : attr.slice(0, eqPos)).toLowerCase().trim();
    const val = eqPos < 0 ? true : attr.slice(eqPos + 1).trim();
    
    if (key === 'expires') result.expires = new Date(val);
    else if (key === 'max-age') result.maxAge = parseInt(val, 10);
    else if (key === 'domain') result.domain = val;
    else if (key === 'path') result.path = val;
    else if (key === 'secure') result.secure = true;
    else if (key === 'httponly') result.httpOnly = true;
    else if (key === 'samesite') result.sameSite = val;
  }
  
  if (options.decodeValues !== false) {
    try { result.value = decodeURIComponent(result.value); } catch {}
  }
  
  return result;
}

/**
 * Parse multiple Set-Cookie headers.
 */
export function parse(input, options = {}) {
  if (!input) return options.map ? {} : [];
  const cookies = Array.isArray(input) ? input : [input];
  const parsed = cookies.map(c => parseString(c, options));
  if (options.map) {
    return parsed.reduce((acc, c) => { acc[c.name] = c; return acc; }, {});
  }
  return parsed;
}

/**
 * Split a combined cookies string into individual Set-Cookie strings.
 */
export function splitCookiesString(cookiesString) {
  if (!cookiesString) return [];
  if (Array.isArray(cookiesString)) return cookiesString;
  const cookies = [];
  let pos = 0, start = 0;
  while (pos < cookiesString.length) {
    if (cookiesString.indexOf(',', pos) === -1) break;
    pos = cookiesString.indexOf(',', pos);
    const nextCookie = cookiesString.slice(pos + 1).trimStart();
    // Jika karakter berikutnya adalah key=value, ini adalah cookie baru
    if (/^[^;=]+=[^;]/.test(nextCookie) && !/expires=/i.test(cookiesString.slice(start, pos))) {
      cookies.push(cookiesString.slice(start, pos).trim());
      start = pos + 1;
    }
    pos++;
  }
  cookies.push(cookiesString.slice(start).trim());
  return cookies.filter(Boolean);
}

export default { parse, parseString, splitCookiesString };
