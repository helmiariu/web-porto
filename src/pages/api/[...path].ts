import { Hono } from "hono";
import { getKV, getCfEnv, getDB } from "@/lib/cloudflare";
import { Resend } from "resend";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { getAdminNotificationHtml, getAutoReplyHtml } from "@/lib/email/templates";


export const app = new Hono().basePath("/api");

let mockBlogsList = [
  {
    id: 1,
    slug: "migrasi-mdxeditor-astro",
    title: "Migrasi MDXEditor di Astro",
    description: "Panduan lengkap mengintegrasikan MDXEditor di dalam halaman admin Astro berbasis SSR.",
    subtitle: "Integrasi Editor Visual & Database D1",
    summary: "Panduan integrasi MDXEditor di Astro dengan Cloudflare D1.",
    publishedAt: new Date().toISOString(),
    image: "/placeholder.jpg",
    tags: JSON.stringify(["astro", "react"]),
    content: "## Pendahuluan\nMDXEditor adalah editor markdown visual yang kaya fitur untuk aplikasi React.",
    isFeatured: true,
    isHidden: false,
    createdAt: new Date().toISOString(),
  }
];

// --- IN-MEMORY MOCK DATA FOR LOCAL DEVELOPMENT (bun run dev) ---
let mockProjectsList = [
  {
    id: 1,
    slug: "porto-astro",
    title: "Porto Astro",
    description: "Personal portfolio website built with Astro v6, Hono, Drizzle ORM, and Tailwind CSS.",
    heroImage: "/placeholder.jpg",
    content: "## Description\nThis is a highly optimized personal portfolio built using Astro v6, Cloudflare Pages, D1 Database, and R2 storage.",
    techStack: JSON.stringify(["astro", "hono", "tailwind", "cloudflare"]),
    isFeatured: true,
    isHidden: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    slug: "ecommerce-app",
    title: "E-Commerce App",
    description: "A high-performance e-commerce storefront powered by Next.js and Cloudflare Workers.",
    heroImage: "/placeholder.jpg",
    content: "## Description\nA modern e-commerce storefront with server-side rendering and dynamic routing.",
    techStack: JSON.stringify(["nextjs", "hono"]),
    isFeatured: false,
    isHidden: false,
    createdAt: new Date().toISOString(),
  }
];

let mockSoftwareList = [
  { id: 1, name: "Astro", slug: "astro", iconType: "iconify", iconValue: "simple-icons:astro", color: "#FF5D01" },
  { id: 2, name: "Hono", slug: "hono", iconType: "iconify", iconValue: "simple-icons:hono", color: "#E36002" },
  { id: 3, name: "Tailwind CSS", slug: "tailwind", iconType: "iconify", iconValue: "simple-icons:tailwindcss", color: "#06B6D4" },
  { id: 4, name: "Cloudflare", slug: "cloudflare", iconType: "iconify", iconValue: "simple-icons:cloudflare", color: "#F38020" },
  { id: 5, name: "Blender", slug: "blender", iconType: "iconify", iconValue: "simple-icons:blender", color: "#E87D0D" }
];


// 1. Endpoint: GET /api/get-email
app.get("/get-email", async (c) => {
  const kv = getKV();
  const email = await kv.get("site:email");
  return c.json({ email });
});

// Endpoint Preview Template Email (Hanya aktif di Mode Development / Local)
app.get("/dev/preview-email", (c) => {
  const isLocal = import.meta.env.DEV || getCfEnv()?.IS_LOCAL === "true" || c.req.header("host")?.includes("localhost") || c.req.header("host")?.includes("127.0.0.1");
  if (!isLocal) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  // Merender template auto-reply untuk pratinjau di browser
  const previewHtml = getAutoReplyHtml(
    "John Doe",
    "Halo Helmi, saya sangat tertarik dengan karya 3D dan portofolio Anda. Apakah kita bisa mendiskusikan peluang kolaborasi?"
  );

  return c.html(previewHtml);
});

// Schema validasi untuk send-email
const sendEmailSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1),
  message: z.string().min(1),
  turnstileToken: z.string().min(1),
});

// 2. Endpoint: POST /api/send-email dengan Zod validation
app.post("/send-email", zValidator("json", sendEmailSchema), async (c) => {
  const { email, name, message, turnstileToken } = c.req.valid("json");
  const cfEnv = getCfEnv();

  const resendApiKey = cfEnv.RESEND_API_KEY || import.meta.env.RESEND_API_KEY;
  const turnstileSecret = cfEnv.TURNSTILE_SECRET_KEY || import.meta.env.TURNSTILE_SECRET_KEY;
  const toEmail = cfEnv.RESEND_TO_EMAIL || import.meta.env.RESEND_TO_EMAIL || "helmiarimbawa46@gmail.com";

  // Verifikasi Turnstile
  const verifyUrl = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
  const turnstileResponse = await fetch(verifyUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      secret: turnstileSecret || "",
      response: turnstileToken,
    }),
  });

  const turnstileResult = (await turnstileResponse.json()) as { success: boolean };
  if (!turnstileResult.success) {
    return c.json({ error: "Captcha verification failed" }, 400);
  }

  if (!resendApiKey) {
    return c.json({ error: "Email service configuration missing" }, 500);
  }

  const resend = new Resend(resendApiKey);
  
  // Alamat pengirim profesional menggunakan domain kustom terverifikasi
  const fromEmail = "Helmi Arimbawa <hello@helmiari.my.id>";

  try {
    // Kirim notifikasi admin dan auto-reply secara paralel
    const [adminMail, autoReplyMail] = await Promise.all([
      resend.emails.send({
        from: fromEmail,
        to: toEmail,
        subject: `New Portfolio Message from ${name}`,
        replyTo: email,
        html: getAdminNotificationHtml(name, email, message),
      }),
      resend.emails.send({
        from: fromEmail,
        to: email, // Kirim ke pengirim pesan asli
        subject: `Terima kasih telah menghubungi saya, ${name}!`,
        html: getAutoReplyHtml(name, message),
      })
    ]);

    if (adminMail.error) {
      throw new Error(adminMail.error.message);
    }

    if (autoReplyMail.error) {
      console.error("Gagal mengirim email auto-reply:", autoReplyMail.error.message);
    }

    return c.json({ success: true, message: "Email sent successfully", data: adminMail.data });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

import { drizzle } from "drizzle-orm/d1";
import { eq, sql } from "drizzle-orm";
import { users, softwareTools, albumMetadata, webAnalytics, aiChatMessages, activityLogs, projects, blogs } from "../../db/schema";
import type { any } from "astro:schema";

// Helper check admin
const isAdmin = async (c: any) => {
  const cfEnv = getCfEnv();
  const isLocalhost = c.req.header("host")?.includes("localhost") ||
    c.req.header("host")?.includes("127.0.0.1") ||
    c.req.header("host")?.includes("8787") ||
    cfEnv?.IS_LOCAL === "true" ||
    c.env?.IS_LOCAL === "true";

  let email = c.req.header("Cf-Access-Authenticated-User-Email") ||
    c.req.raw.headers.get("cf-access-authenticated-user-email");

  if (!email) {
    try {
      const { getSession } = await import("auth-astro/server");
      const session = await getSession(c.req.raw);
      email = session?.user?.email;
    } catch (e) { }
  }

  console.log(`[isAdmin Debug] email: "${email}", isLocalhost: ${isLocalhost}, cfEnv.IS_LOCAL: ${cfEnv?.IS_LOCAL}, c.env.IS_LOCAL: ${c.env?.IS_LOCAL}`);

  if (isLocalhost && !email) {
    return true; // Dev bypass
  }

  if (!email) {
    console.error("[isAdmin Debug] No email found in headers or session.");
    return false;
  }

  const rawDb = getDB();
  const db = drizzle(rawDb);

  try {
    const adminUser = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    const isAuthorized = adminUser.length > 0 && adminUser[0].role === "admin";
    console.log(`[isAdmin Debug] User database lookup for "${email}": found=${adminUser.length > 0}, role=${adminUser[0]?.role}, isAuthorized=${isAuthorized}`);
    return isAuthorized;
  } catch (error: any) {
    console.error(`[isAdmin Debug] Database error during admin check:`, error);
    return false;
  }
};

// --- REST API ADMIN: SOFTWARE TOOLS ---

// 1. GET /api/admin/software
app.get("/admin/software", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  const rawDb = getDB();
  if ((rawDb as any).isMock) {
    return c.json(mockSoftwareList);
  }

  const db = drizzle(rawDb);
  const list = await db.select().from(softwareTools);
  return c.json(list);
});

// 2. POST /api/admin/software
app.post("/admin/software", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  const rawDb = getDB();
  const isMock = !!(rawDb as any).isMock;

  // Handle body parsing depending on content type
  const contentType = c.req.header("content-type");
  let name, slug, iconType, color, iconValue, file;
  if (contentType?.includes("json")) {
    const body = await c.req.json();
    name = body.name;
    slug = body.slug;
    iconType = body.iconType;
    color = body.color;
    iconValue = body.iconValue;
  } else {
    const body = await c.req.parseBody();
    name = body.name as string;
    slug = body.slug as string;
    iconType = body.iconType as string;
    color = body.color as string;
    iconValue = body.iconValue as string;
    file = body.file as File;
  }

  if (!name || !slug || !iconType) {
    return c.json({ error: "Missing fields" }, 400);
  }

  if (iconType === "custom_r2" && file && !isMock) {
    const cfEnv = getCfEnv();
    const bucket = cfEnv.GALLERY_BUCKET;
    if (!bucket) return c.json({ error: "R2 bucket not bound" }, 500);

    const r2Key = `assets/icons/${slug}.svg`;
    const arrayBuffer = await file.arrayBuffer();
    await bucket.put(r2Key, arrayBuffer, {
      httpMetadata: { contentType: "image/svg+xml" }
    });
    iconValue = r2Key;
  } else if (iconType === "custom_r2" && isMock) {
    iconValue = `mock/icons/${slug}.svg`;
  }

  if (isMock) {
    const newTool = {
      id: Date.now(),
      name,
      slug,
      iconType,
      iconValue: iconValue || `mock/icons/${slug}.svg`,
      color: color || null
    };
    mockSoftwareList.push(newTool);
    return c.json({ success: true });
  }

  const db = drizzle(rawDb);
  await db.insert(softwareTools).values({
    name,
    slug,
    iconType,
    iconValue,
    color: color || null,
  });

  try {
    const { logActivity } = await import("@/lib/activity");
    await logActivity("admin_create_software", `Admin menambah software tool baru: "${name}" (${slug})`);
  } catch (e) { }

  return c.json({ success: true });
});

// 3. PUT /api/admin/software/:id
app.put("/admin/software/:id", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  const id = parseInt(c.req.param("id"));
  const body = await c.req.json();
  const { name, slug, iconType, iconValue, color } = body;

  const rawDb = getDB();
  if ((rawDb as any).isMock) {
    mockSoftwareList = mockSoftwareList.map(item =>
      item.id === id ? { ...item, name, slug, iconType, iconValue, color } : item
    );
    return c.json({ success: true });
  }

  const db = drizzle(rawDb);
  await db.update(softwareTools)
    .set({
      name,
      slug,
      iconType,
      iconValue,
      color: color || null,
    })
    .where(eq(softwareTools.id, id));

  try {
    const { logActivity } = await import("@/lib/activity");
    await logActivity("admin_update_software", `Admin memperbarui software tool: "${name}" (${slug})`);
  } catch (e) { }

  return c.json({ success: true });
});

// 4. DELETE /api/admin/software/:id
app.delete("/admin/software/:id", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  const id = parseInt(c.req.param("id"));
  const rawDb = getDB();
  if ((rawDb as any).isMock) {
    mockSoftwareList = mockSoftwareList.filter(item => item.id !== id);
    return c.json({ success: true });
  }

  const db = drizzle(rawDb);

  let toolName = `ID ${id}`;
  let toolSlug = "";
  try {
    const tool = await db.select().from(softwareTools).where(eq(softwareTools.id, id)).limit(1);
    if (tool.length > 0) {
      toolName = tool[0].name;
      toolSlug = tool[0].slug;
    }
  } catch (e) { }

  await db.delete(softwareTools).where(eq(softwareTools.id, id));

  // Bersihkan slug dari albumMetadata jika ada
  if (toolSlug) {
    try {
      const allMeta = await db.select().from(albumMetadata);
      for (const meta of allMeta) {
        let swList: string[] = [];
        try {
          swList = JSON.parse(meta.softwareList || "[]");
        } catch (e) { }
        if (swList.includes(toolSlug)) {
          const updatedList = swList.filter((s) => s !== toolSlug);
          await db
            .update(albumMetadata)
            .set({ softwareList: JSON.stringify(updatedList) })
            .where(eq(albumMetadata.albumSlug, meta.albumSlug));
        }
      }
    } catch (err) {
      console.error("Gagal membersihkan softwareList di albumMetadata:", err);
    }
  }

  try {
    const { logActivity } = await import("@/lib/activity");
    await logActivity("admin_delete_software", `Admin menghapus software tool: "${toolName}"`);
  } catch (e) { }

  return c.json({ success: true });
});

// --- REST API ADMIN: ALBUMS & FILE MANAGEMENT ---

// 5. GET /api/admin/albums (Merge D1 & R2)
app.get("/admin/albums", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  const cfEnv = getCfEnv();
  const bucket = cfEnv.GALLERY_BUCKET;

  const isLocalhost = c.req.header("host")?.includes("localhost") ||
    c.req.header("host")?.includes("127.0.0.1") ||
    c.req.header("host")?.includes("8787");

  if (!bucket && isLocalhost) {
    return c.json({
      albums: [
        {
          albumSlug: "helmet",
          title: "Sci-Fi Helmet Design",
          files: [
            { key: "assets/3Dgallery/helmet/helmet.glb", name: "helmet.glb", size: 12500000 },
            { key: "assets/3Dgallery/helmet/render1.webp", name: "render1.webp", size: 450000 },
            { key: "assets/3Dgallery/helmet/render2.webp", name: "render2.webp", size: 550000 }
          ],
          softwareList: ["blender", "zbrush"],
          isFeatured: false,
          isHidden: false
        },
        {
          albumSlug: "house",
          title: "Cozy Wooden Cabin",
          files: [
            { key: "assets/3Dgallery/house/house.glb", name: "house.glb", size: 22000000 },
            { key: "assets/3Dgallery/house/preview.jpg", name: "preview.jpg", size: 850000 }
          ],
          softwareList: ["blender", "maya"],
          isFeatured: false,
          isHidden: false
        }
      ],
      softwareTools: mockSoftwareList,
      bucketName: "mock-local-bucket"
    });
  }

  if (!bucket) return c.json({ error: "R2 bucket GALLERY_BUCKET not bound" }, 500);

  const rawDb = getDB();
  const db = drizzle(rawDb);

  const allSoftware = await db.select().from(softwareTools);
  const allMeta = await db.select().from(albumMetadata);
  const metaMap = new Map(allMeta.map((m) => [m.albumSlug, m]));

  const response = await bucket.list({ prefix: "assets/3Dgallery/" });

  const albums: Record<string, {
    albumSlug: string;
    title: string;
    files: Array<{ key: string; name: string; size: number }>;
    softwareList: string[];
    isFeatured: boolean;
    isHidden: boolean;
  }> = {};

  for (const obj of response.objects) {
    const key = obj.key;
    const parts = key.split("/");
    if (parts.length >= 4) {
      const albumSlug = parts[2];
      const name = parts[3];
      if (!albumSlug) continue;

      if (!albums[albumSlug]) {
        const dbMeta = metaMap.get(albumSlug);
        let swList: string[] = [];
        if (dbMeta) {
          try {
            swList = JSON.parse(dbMeta.softwareList);
          } catch (e) { }
        }
        albums[albumSlug] = {
          albumSlug,
          title: dbMeta?.title || albumSlug.replace(/-/g, " "),
          files: [],
          softwareList: swList,
          isFeatured: dbMeta?.isFeatured || false,
          isHidden: dbMeta?.isHidden || false,
        };
      }

      albums[albumSlug].files.push({
        key,
        name,
        size: obj.size,
      });
    }
  }

  const bucketName = cfEnv.GALLERY_BUCKET_NAME || import.meta.env.GALLERY_BUCKET_NAME || "dev-web-porto-r2";

  return c.json({
    albums: Object.values(albums),
    softwareTools: allSoftware,
    bucketName: bucketName,
  });
});

// 6. POST /api/admin/albums/metadata (Upsert)
app.post("/admin/albums/metadata", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  const body = await c.req.json();
  const { albumSlug, title, softwareList, isFeatured, isHidden } = body;

  const rawDb = getDB();
  const db = drizzle(rawDb);
  const existing = await db.select().from(albumMetadata).where(eq(albumMetadata.albumSlug, albumSlug)).limit(1);

  const swJson = JSON.stringify(softwareList || []);
  const featVal = isFeatured === true || isFeatured === "true";
  const hideVal = isHidden === true || isHidden === "true";

  if (existing.length > 0) {
    await db.update(albumMetadata)
      .set({
        title,
        softwareList: swJson,
        isFeatured: featVal,
        isHidden: hideVal,
      })
      .where(eq(albumMetadata.albumSlug, albumSlug));
  } else {
    await db.insert(albumMetadata).values({
      albumSlug,
      title,
      softwareList: swJson,
      isFeatured: featVal,
      isHidden: hideVal,
    });
  }

  try {
    const { logActivity } = await import("@/lib/activity");
    await logActivity("admin_update_album_metadata", `Admin memperbarui metadata album: "${title}" (${albumSlug})`);
  } catch (e) { }

  return c.json({ success: true });
});

// 7. POST /api/admin/albums/upload (Upload file to R2)
app.post("/admin/albums/upload", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  const cfEnv = getCfEnv();
  const bucket = cfEnv.GALLERY_BUCKET;
  if (!bucket) return c.json({ error: "R2 bucket not bound" }, 500);

  const body = await c.req.parseBody();
  const albumSlug = body.albumSlug as string;
  const file = body.file as File;

  if (!albumSlug || !file) {
    return c.json({ error: "Missing albumSlug or file" }, 400);
  }

  const fileName = file.name.replace(/[^a-zA-Z0-9.\-_ ()]/g, "");
  const r2Key = `assets/3Dgallery/${albumSlug}/${fileName}`;
  const arrayBuffer = await file.arrayBuffer();

  await bucket.put(r2Key, arrayBuffer, {
    httpMetadata: { contentType: file.type }
  });

  try {
    const { logActivity } = await import("@/lib/activity");
    await logActivity("admin_upload_file", `Admin mengunggah file "${fileName}" ke album "${albumSlug}"`);
  } catch (e) { }

  return c.json({ success: true, key: r2Key });
});

// 8. POST /api/admin/albums/delete-file
app.post("/admin/albums/delete-file", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  const cfEnv = getCfEnv();
  const bucket = cfEnv.GALLERY_BUCKET;
  if (!bucket) return c.json({ error: "R2 bucket not bound" }, 500);

  const body = await c.req.json();
  const { key } = body;

  if (!key) return c.json({ error: "Missing key" }, 400);

  const parts = key.split("/");
  const albumSlug = parts[2] || "unknown";
  const fileName = parts[3] || "unknown";

  await bucket.delete(key);

  try {
    const { logActivity } = await import("@/lib/activity");
    await logActivity("admin_delete_file", `Admin menghapus file "${fileName}" dari album "${albumSlug}"`);
  } catch (e) { }

  return c.json({ success: true });
});

// 9. POST /api/admin/albums/create (Buat Album Baru)
app.post("/admin/albums/create", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  const body = await c.req.json();
  const { slug, title } = body;

  if (!slug || !title) {
    return c.json({ error: "Missing slug or title" }, 400);
  }

  const cleanSlug = slug.toLowerCase().replace(/[^a-z0-9-]/g, "");
  if (!cleanSlug) {
    return c.json({ error: "Invalid slug format" }, 400);
  }

  const cfEnv = getCfEnv();
  const bucket = cfEnv.GALLERY_BUCKET;
  if (!bucket) return c.json({ error: "R2 bucket not bound" }, 500);

  const rawDb = getDB();
  const db = drizzle(rawDb);

  const existing = await db
    .select()
    .from(albumMetadata)
    .where(eq(albumMetadata.albumSlug, cleanSlug))
    .limit(1);

  if (existing.length > 0) {
    return c.json({ error: "Album slug already exists" }, 400);
  }

  // 1. Tulis placeholder file .keep di R2
  const placeholderKey = `assets/3Dgallery/${cleanSlug}/.keep`;
  await bucket.put(placeholderKey, new ArrayBuffer(0));

  // 2. Simpan metadata awal ke D1
  await db.insert(albumMetadata).values({
    albumSlug: cleanSlug,
    title: title,
    softwareList: JSON.stringify([]),
  });

  // 3. Log aktivitas
  try {
    const { logActivity } = await import("@/lib/activity");
    await logActivity("admin_create_album", `Admin membuat album baru: "${title}" (${cleanSlug})`);
  } catch (e) { }

  return c.json({ success: true });
});

// 9.5. POST /api/admin/albums/delete (Hapus Album Terpilih)
app.post("/admin/albums/delete", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  const body = await c.req.json();
  const { albumSlugs } = body;

  if (!albumSlugs || !Array.isArray(albumSlugs) || albumSlugs.length === 0) {
    return c.json({ error: "Missing albumSlugs" }, 400);
  }

  const cfEnv = getCfEnv();
  const bucket = cfEnv.GALLERY_BUCKET;

  const rawDb = getDB();
  const db = drizzle(rawDb);

  try {
    for (const slug of albumSlugs) {
      // 1. Hapus berkas R2 dengan prefix folder album
      if (bucket) {
        let response = await bucket.list({ prefix: `assets/3Dgallery/${slug}/` });
        while (response.objects.length > 0) {
          const keys = response.objects.map((obj: any) => obj.key);
          await Promise.all(keys.map((key: any) => bucket.delete(key)));
          if (response.truncated) {
            response = await bucket.list({ prefix: `assets/3Dgallery/${slug}/`, cursor: response.cursor });
          } else {
            break;
          }
        }
      }

      // 2. Hapus metadata dari D1 Database
      await db.delete(albumMetadata).where(eq(albumMetadata.albumSlug, slug));
    }

    // 3. Log aktivitas
    try {
      const { logActivity } = await import("@/lib/activity");
      await logActivity("admin_delete_album", `Admin menghapus album secara bulk: ${albumSlugs.join(", ")}`);
    } catch (e) { }

    return c.json({ success: true });
  } catch (err: any) {
    console.error("Gagal menghapus album:", err);
    return c.json({ error: "Failed to delete albums", details: err.message }, 500);
  }
});

// 10. GET /api/admin/analytics (Dapatkan metrik analitik riil)
app.get("/admin/analytics", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  const isLocalhost = c.req.header("host")?.includes("localhost") ||
    c.req.header("host")?.includes("127.0.0.1") ||
    c.req.header("host")?.includes("8787");

  if (isLocalhost) {
    const datesList = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toISOString().split("T")[0];
    });

    const weeklyChartData = datesList.map((date, idx) => ({
      date,
      count: [120, 190, 80, 240, 150, 310, 270][idx] || 0
    }));

    return c.json({
      totalPageviews: 1250,
      uniqueVisitors: 450,
      totalAiSessions: 84,
      registeredUsers: 2,
      topPages: [
        { pagePath: "/", count: 650 },
        { pagePath: "/projects", count: 320 },
        { pagePath: "/3Dgallery", count: 180 },
        { pagePath: "/blog", count: 80 },
        { pagePath: "/admin", count: 20 }
      ],
      topCountries: [
        { country: "ID", count: 850 },
        { country: "SG", count: 200 },
        { country: "US", count: 120 },
        { country: "MY", count: 60 },
        { country: "JP", count: 20 }
      ],
      weeklyPageviews: weeklyChartData,
      recentActivities: [
        { id: 1, type: "user_login", description: "Pengguna helmiarimbawa46@gmail.com masuk sistem", created_at: new Date().toISOString() },
        { id: 2, type: "admin_create_album", description: "Admin membuat album baru: \"Sci-Fi Helmet\"", created_at: new Date(Date.now() - 3600000).toISOString() },
        { id: 3, type: "admin_update_software", description: "Admin memperbarui software Blender", created_at: new Date(Date.now() - 7200000).toISOString() }
      ]
    });
  }

  const rawDb = getDB();
  const db = drizzle(rawDb);

  try {
    // 1. Pageviews
    const totalPageviewsRes = await db.select({ count: sql<number>`count(*)` }).from(webAnalytics);
    const totalPageviews = totalPageviewsRes[0]?.count || 0;

    // 2. Unique Visitors (kombinasi UA dan Negara)
    const uniqueVisitorsRes = await db.select({ count: sql<number>`count(distinct(user_agent || '-' || country))` }).from(webAnalytics);
    const uniqueVisitors = uniqueVisitorsRes[0]?.count || 0;

    // 3. AI Sessions
    const totalAiSessionsRes = await db.select({ count: sql<number>`count(distinct(session_id))` }).from(aiChatMessages);
    const totalAiSessions = totalAiSessionsRes[0]?.count || 0;

    // 4. Registered Users
    const registeredUsersRes = await db.select({ count: sql<number>`count(*)` }).from(users);
    const registeredUsers = registeredUsersRes[0]?.count || 0;

    // 5. Top Pages
    const topPages = await db
      .select({
        pagePath: webAnalytics.pagePath,
        count: sql<number>`count(*)`
      })
      .from(webAnalytics)
      .groupBy(webAnalytics.pagePath)
      .orderBy(sql`count(*) desc`)
      .limit(5);

    // 6. Top Countries
    const topCountries = await db
      .select({
        country: webAnalytics.country,
        count: sql<number>`count(*)`
      })
      .from(webAnalytics)
      .groupBy(webAnalytics.country)
      .orderBy(sql`count(*) desc`)
      .limit(5);

    // 7. Weekly Pageviews (7 hari terakhir)
    const weeklyPageviews = await db
      .select({
        date: sql<string>`date(created_at)`,
        count: sql<number>`count(*)`
      })
      .from(webAnalytics)
      .where(sql`created_at >= datetime('now', '-7 days')`)
      .groupBy(sql`date(created_at)`)
      .orderBy(sql`date(created_at) asc`);

    // Format grafik 7 hari terakhir agar lengkap (isi 0 jika ada tanggal kosong)
    const datesList = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toISOString().split("T")[0];
    });

    const countsMap = new Map(weeklyPageviews.map((item) => [item.date, item.count]));
    const weeklyChartData = datesList.map((date) => ({
      date,
      count: countsMap.get(date) || 0
    }));

    // 8. Recent Activities (ambil 5 saja untuk dashboard overview)
    const recentActivities = await db
      .select()
      .from(activityLogs)
      .orderBy(sql`created_at desc`)
      .limit(5);

    return c.json({
      totalPageviews,
      uniqueVisitors,
      totalAiSessions,
      registeredUsers,
      topPages,
      topCountries,
      weeklyPageviews: weeklyChartData,
      recentActivities,
    });
  } catch (e: any) {
    console.error("Gagal memproses analitik:", e);
    return c.json({ error: "Gagal mengambil data analitik", details: e.message }, 500);
  }
});

// 11. GET /api/admin/activities (Ambil 10 aktivitas terbaru untuk dropdown bel)
app.get("/admin/activities", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  const isLocalhost = c.req.header("host")?.includes("localhost") ||
    c.req.header("host")?.includes("127.0.0.1") ||
    c.req.header("host")?.includes("8787");

  if (isLocalhost) {
    return c.json([
      { id: 1, type: "user_login", description: "Pengguna helmiarimbawa46@gmail.com masuk sistem", createdAt: new Date().toISOString() },
      { id: 2, type: "admin_create_album", description: "Admin membuat album baru: \"Sci-Fi Helmet\"", createdAt: new Date(Date.now() - 3600000).toISOString() },
      { id: 3, type: "admin_update_software", description: "Admin memperbarui software Blender", createdAt: new Date(Date.now() - 7200000).toISOString() }
    ]);
  }

  const rawDb = getDB();
  const db = drizzle(rawDb);

  try {
    const list = await db
      .select()
      .from(activityLogs)
      .orderBy(sql`created_at desc`)
      .limit(10);
    return c.json(list);
  } catch (e: any) {
    return c.json({ error: "Gagal mengambil log aktivitas", details: e.message }, 500);
  }
});

// 12. POST /api/admin/albums/rename-file (Ganti nama berkas di R2 secara aman)
app.post("/admin/albums/rename-file", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  const body = await c.req.json();
  const { albumSlug, oldKey, newFileName } = body;

  if (!albumSlug || !oldKey || !newFileName) {
    return c.json({ error: "Missing parameters" }, 400);
  }

  const cfEnv = getCfEnv();
  const bucket = cfEnv.GALLERY_BUCKET;
  if (!bucket) return c.json({ error: "R2 bucket not bound" }, 500);

  // Bersihkan nama file baru agar aman
  const cleanFileName = newFileName.replace(/[^a-zA-Z0-9.\-_ ()]/g, "");
  if (!cleanFileName) return c.json({ error: "Invalid filename" }, 400);

  const newKey = `assets/3Dgallery/${albumSlug}/${cleanFileName}`;

  if (newKey === oldKey) {
    return c.json({ error: "New name is the same as the old name" }, 400);
  }

  try {
    // Cek apakah key baru sudah ada di R2
    const checkExisting = await bucket.head(newKey);
    if (checkExisting) {
      return c.json({ error: "A file with this name already exists in the album" }, 400);
    }

    // Ambil object lama
    const obj = await bucket.get(oldKey);
    if (!obj) {
      return c.json({ error: "Old file not found in R2" }, 404);
    }

    // Put ke key baru (Stream transfer)
    await bucket.put(newKey, obj.body, {
      httpMetadata: obj.httpMetadata,
      customMetadata: obj.customMetadata
    });

    // Hapus key lama
    await bucket.delete(oldKey);

    // Ekstrak nama file lama untuk log
    const oldParts = oldKey.split("/");
    const oldName = oldParts[oldParts.length - 1] || oldKey;

    // Log aktivitas
    try {
      const { logActivity } = await import("@/lib/activity");
      await logActivity(
        "admin_rename_file",
        `Admin mengubah nama file di album "${albumSlug}": dari "${oldName}" menjadi "${cleanFileName}"`
      );
    } catch (e) { }

    return c.json({ success: true, newKey });
  } catch (e: any) {
    console.error("Gagal mengubah nama file:", e);
    return c.json({ error: "Failed to rename file", details: e.message }, 500);
  }
});

// 13. POST /api/admin/albums/upload/start (Inisialisasi Multipart Upload R2)
app.post("/admin/albums/upload/start", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  const body = await c.req.json();
  const { albumSlug, fileName, fileType } = body;

  if (!albumSlug || !fileName) {
    return c.json({ error: "Missing parameters" }, 400);
  }

  const cfEnv = getCfEnv();
  const bucket = cfEnv.GALLERY_BUCKET;
  if (!bucket) return c.json({ error: "R2 bucket not bound" }, 500);

  const cleanFileName = fileName.replace(/[^a-zA-Z0-9.\-_ ()]/g, "");
  const r2Key = `assets/3Dgallery/${albumSlug}/${cleanFileName}`;

  try {
    const upload = await bucket.createMultipartUpload(r2Key, {
      httpMetadata: { contentType: fileType || "application/octet-stream" }
    });

    return c.json({
      uploadId: upload.uploadId,
      key: upload.key
    });
  } catch (e: any) {
    console.error("Gagal inisialisasi multipart upload:", e);
    return c.json({ error: "Failed to start multipart upload", details: e.message }, 500);
  }
});

// 14. POST /api/admin/albums/upload/part (Unggah Part Chunk)
app.post("/admin/albums/upload/part", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  const body = await c.req.parseBody();
  const key = body.key as string;
  const uploadId = body.uploadId as string;
  const partNumber = parseInt(body.partNumber as string);
  const file = body.file as File;

  if (!key || !uploadId || isNaN(partNumber) || !file) {
    return c.json({ error: "Missing parameters" }, 400);
  }

  const cfEnv = getCfEnv();
  const bucket = cfEnv.GALLERY_BUCKET;
  if (!bucket) return c.json({ error: "R2 bucket not bound" }, 500);

  try {
    const arrayBuffer = await file.arrayBuffer();
    const upload = await bucket.resumeMultipartUpload(key, uploadId);
    const uploadedPart = await upload.uploadPart(partNumber, arrayBuffer);

    return c.json({
      partNumber: uploadedPart.partNumber,
      etag: uploadedPart.etag
    });
  } catch (e: any) {
    console.error(`Gagal mengunggah part ${partNumber}:`, e);
    return c.json({ error: `Failed to upload part ${partNumber}`, details: e.message }, 500);
  }
});

// 15. POST /api/admin/albums/upload/complete (Selesaikan Multipart Upload R2)
app.post("/admin/albums/upload/complete", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  const body = await c.req.json();
  const { key, uploadId, parts, fileName, albumSlug } = body;

  if (!key || !uploadId || !parts || !Array.isArray(parts) || !fileName || !albumSlug) {
    return c.json({ error: "Missing parameters" }, 400);
  }

  const cfEnv = getCfEnv();
  const bucket = cfEnv.GALLERY_BUCKET;
  if (!bucket) return c.json({ error: "R2 bucket not bound" }, 500);

  try {
    const upload = await bucket.resumeMultipartUpload(key, uploadId);
    await upload.complete(parts);

    // Log aktivitas
    try {
      const { logActivity } = await import("@/lib/activity");
      await logActivity(
        "admin_upload_file",
        `Admin mengunggah file (Multipart) "${fileName}" ke album "${albumSlug}"`
      );
    } catch (e) { }

    return c.json({ success: true });
  } catch (e: any) {
    console.error("Gagal menyelesaikan multipart upload:", e);
    return c.json({ error: "Failed to complete multipart upload", details: e.message }, 500);
  }
});

// --- REST API ADMIN: PROJECTS MANAGEMENT ---

// 1. GET /api/admin/projects (Dapatkan semua proyek)
app.get("/admin/projects", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  const rawDb = getDB();
  if ((rawDb as any).isMock) {
    return c.json(mockProjectsList);
  }

  const db = drizzle(rawDb);
  try {
    const list = await db.select().from(projects).orderBy(sql`created_at desc`);
    return c.json(list);
  } catch (e: any) {
    return c.json({ error: "Gagal mengambil data proyek", details: e.message }, 500);
  }
});

// 2. POST /api/admin/projects (Buat proyek baru)
app.post("/admin/projects", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  try {
    const body = await c.req.parseBody();
    const slug = body.slug as string;
    const title = body.title as string;
    const description = body.description as string;
    const content = body.content as string;
    const techStack = body.techStack as string; // JSON string
    const isFeaturedStr = body.isFeatured as string; // 'true' | 'false'
    const isHiddenStr = body.isHidden as string; // 'true' | 'false'
    const file = body.file as File;
    let heroImage = body.heroImage as string;

    if (!slug || !title || !description || !content) {
      return c.json({ error: "Kolom wajib tidak boleh kosong" }, 400);
    }

    const cleanSlug = slug.toLowerCase().replace(/[^a-z0-9-]/g, "");
    const isFeatured = isFeaturedStr === "true";
    const isHidden = isHiddenStr === "true";

    const rawDb = getDB();
    const isMock = !!(rawDb as any).isMock;

    // Handle file upload jika ada file kustom
    if (file && file.size > 0 && !isMock) {
      const cfEnv = getCfEnv();
      const bucket = cfEnv.GALLERY_BUCKET;
      if (!bucket) return c.json({ error: "R2 bucket tidak bound" }, 500);

      const fileExt = file.name.split('.').pop() || 'webp';
      const r2Key = `assets/projects/${cleanSlug}/hero.${fileExt}`;
      const arrayBuffer = await file.arrayBuffer();

      await bucket.put(r2Key, arrayBuffer, {
        httpMetadata: { contentType: file.type || "image/webp" }
      });
      heroImage = `/api/assets/${r2Key}`;
    } else if (file && file.size > 0 && isMock) {
      heroImage = "/placeholder.jpg";
    }

    if (!heroImage) {
      heroImage = "/placeholder.jpg";
    }

    if (isMock) {
      const existing = mockProjectsList.find(p => p.slug === cleanSlug);
      if (existing) {
        return c.json({ error: "Slug proyek sudah terdaftar, silakan gunakan slug lain." }, 400);
      }
      const newProj = {
        id: Date.now(),
        slug: cleanSlug,
        title,
        description,
        heroImage,
        content,
        techStack: techStack || "[]",
        isFeatured,
        isHidden,
        createdAt: new Date().toISOString(),
      };
      mockProjectsList.unshift(newProj);
      return c.json({ success: true });
    }

    const db = drizzle(rawDb);

    // Cek slug unik
    const existing = await db.select().from(projects).where(eq(projects.slug, cleanSlug)).limit(1);
    if (existing.length > 0) {
      return c.json({ error: "Slug proyek sudah terdaftar, silakan gunakan slug lain." }, 400);
    }

    await db.insert(projects).values({
      slug: cleanSlug,
      title,
      description,
      heroImage,
      content,
      techStack: techStack || "[]",
      isFeatured,
      isHidden,
    });

    try {
      const { logActivity } = await import("@/lib/activity");
      await logActivity("admin_create_project", `Admin membuat proyek baru: "${title}" (${cleanSlug})`);
    } catch (e) { }

    return c.json({ success: true });
  } catch (err: any) {
    console.error("Gagal membuat proyek:", err);
    return c.json({ error: "Gagal menyimpan proyek ke database", details: err.message }, 500);
  }
});

// 3. PUT /api/admin/projects/:id (Perbarui proyek)
app.put("/admin/projects/:id", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  const id = parseInt(c.req.param("id"));

  try {
    const body = await c.req.parseBody();
    const slug = body.slug as string;
    const title = body.title as string;
    const description = body.description as string;
    const content = body.content as string;
    const techStack = body.techStack as string; // JSON string
    const isFeaturedStr = body.isFeatured as string; // 'true' | 'false'
    const isHiddenStr = body.isHidden as string; // 'true' | 'false'
    const file = body.file as File;
    let heroImage = body.heroImage as string;

    if (!slug || !title || !description || !content) {
      return c.json({ error: "Kolom wajib tidak boleh kosong" }, 400);
    }

    const cleanSlug = slug.toLowerCase().replace(/[^a-z0-9-]/g, "");
    const isFeatured = isFeaturedStr === "true";
    const isHidden = isHiddenStr === "true";

    const rawDb = getDB();
    const isMock = !!(rawDb as any).isMock;

    // Handle file upload jika ada file baru diunggah
    if (file && file.size > 0 && !isMock) {
      const cfEnv = getCfEnv();
      const bucket = cfEnv.GALLERY_BUCKET;
      if (!bucket) return c.json({ error: "R2 bucket tidak bound" }, 500);

      const fileExt = file.name.split('.').pop() || 'webp';
      const r2Key = `assets/projects/${cleanSlug}/hero.${fileExt}`;
      const arrayBuffer = await file.arrayBuffer();

      await bucket.put(r2Key, arrayBuffer, {
        httpMetadata: { contentType: file.type || "image/webp" }
      });
      heroImage = `/api/assets/${r2Key}`;
    } else if (file && file.size > 0 && isMock) {
      heroImage = "/placeholder.jpg";
    }

    if (isMock) {
      const existing = mockProjectsList.find(p => p.slug === cleanSlug && p.id !== id);
      if (existing) {
        return c.json({ error: "Slug proyek sudah terdaftar oleh proyek lain." }, 400);
      }
      mockProjectsList = mockProjectsList.map(p =>
        p.id === id ? {
          ...p,
          slug: cleanSlug,
          title,
          description,
          heroImage: heroImage || p.heroImage || "/placeholder.jpg",
          content,
          techStack: techStack || "[]",
          isFeatured,
          isHidden
        } : p
      );
      return c.json({ success: true });
    }

    const db = drizzle(rawDb);

    // Cek slug unik
    const existing = await db.select().from(projects).where(eq(projects.slug, cleanSlug)).limit(1);
    if (existing.length > 0 && existing[0].id !== id) {
      return c.json({ error: "Slug proyek sudah terdaftar oleh proyek lain." }, 400);
    }

    await db.update(projects)
      .set({
        slug: cleanSlug,
        title,
        description,
        heroImage: heroImage || "/placeholder.jpg",
        content,
        techStack: techStack || "[]",
        isFeatured,
        isHidden,
      })
      .where(eq(projects.id, id));

    try {
      const { logActivity } = await import("@/lib/activity");
      await logActivity("admin_update_project", `Admin memperbarui proyek: "${title}" (${cleanSlug})`);
    } catch (e) { }

    return c.json({ success: true });
  } catch (err: any) {
    console.error("Gagal memperbarui proyek:", err);
    return c.json({ error: "Gagal memperbarui proyek di database", details: err.message }, 500);
  }
});

// 4.5. POST /api/admin/projects/upload-gallery (Upload gambar tambahan ke folder project di R2)
app.post("/admin/projects/upload-gallery", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  try {
    const body = await c.req.parseBody();
    const slug = body.slug as string;
    const file = body.file as File;

    if (!slug || !file || !file.size) {
      return c.json({ error: "Missing slug or file" }, 400);
    }

    const cleanSlug = slug.toLowerCase().replace(/[^a-z0-9-]/g, "");
    const cleanName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "");

    const rawDb = getDB();
    const isMock = !!(rawDb as any).isMock;

    // Mock mode untuk local dev — simulasikan sukses tanpa R2
    if (isMock) {
      return c.json({
        success: true,
        path: `/api/assets/projects/${cleanSlug}/${cleanName}`
      });
    }

    const cfEnv = getCfEnv();
    const bucket = cfEnv.GALLERY_BUCKET;
    if (!bucket) return c.json({ error: "R2 bucket tidak bound" }, 500);

    const r2Key = `assets/projects/${cleanSlug}/${cleanName}`;
    const arrayBuffer = await file.arrayBuffer();

    await bucket.put(r2Key, arrayBuffer, {
      httpMetadata: { contentType: file.type || "image/webp" }
    });

    try {
      const { logActivity } = await import("@/lib/activity");
      await logActivity(
        "admin_upload_gallery",
        `Admin mengunggah gambar gallery "${cleanName}" ke proyek "${cleanSlug}"`
      );
    } catch (e) {}

    return c.json({ success: true, path: `/api/assets/${r2Key}` });
  } catch (err: any) {
    console.error("Gagal upload gallery proyek:", err);
    return c.json({ error: "Gagal mengunggah gambar gallery", details: err.message }, 500);
  }
});

// 4. POST /api/admin/projects/delete (Hapus proyek secara bulk)
app.post("/admin/projects/delete", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  try {
    const body = await c.req.json();
    const { ids, slugs } = body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return c.json({ error: "Parameter ids wajib diisi" }, 400);
    }

    const rawDb = getDB();
    if ((rawDb as any).isMock) {
      mockProjectsList = mockProjectsList.filter(p => !ids.includes(p.id));
      return c.json({ success: true });
    }

    const cfEnv = getCfEnv();
    const bucket = cfEnv.GALLERY_BUCKET;

    const db = drizzle(rawDb);

    // 1. Hapus berkas R2 di folder assets/projects/[slug] jika ada
    if (bucket && slugs && Array.isArray(slugs)) {
      for (const slug of slugs) {
        let response = await bucket.list({ prefix: `assets/projects/${slug}/` });
        while (response.objects.length > 0) {
          const keys = response.objects.map((obj: any) => obj.key);
          await Promise.all(keys.map((key: any) => bucket.delete(key)));
          if (response.truncated) {
            response = await bucket.list({ prefix: `assets/projects/${slug}/`, cursor: response.cursor });
          } else {
            break;
          }
        }
      }
    }

    // 2. Hapus data metadata proyek dari database D1
    for (const id of ids) {
      await db.delete(projects).where(eq(projects.id, id));
    }

    try {
      const { logActivity } = await import("@/lib/activity");
      await logActivity("admin_delete_projects", `Admin menghapus bulk ${ids.length} proyek`);
    } catch (e) { }

    return c.json({ success: true });
  } catch (err: any) {
    console.error("Gagal menghapus proyek secara bulk:", err);
    return c.json({ error: "Gagal menghapus proyek dari database", details: err.message }, 500);
  }
});

// --- REST API ADMIN: BLOGS MANAGEMENT ---

// 1. GET /api/admin/blogs (Dapatkan semua blog)
app.get("/admin/blogs", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  const rawDb = getDB();
  if ((rawDb as any).isMock) {
    return c.json(mockBlogsList);
  }

  const db = drizzle(rawDb);
  try {
    const list = await db.select().from(blogs).orderBy(sql`published_at desc`);
    return c.json(list);
  } catch (e: any) {
    return c.json({ error: "Gagal mengambil data blog", details: e.message }, 500);
  }
});

// 2. POST /api/admin/blogs (Buat blog baru)
app.post("/admin/blogs", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  try {
    const body = await c.req.parseBody();
    const slug = body.slug as string;
    const title = body.title as string;
    const subtitle = body.subtitle as string;
    const description = body.description as string;
    const summary = body.summary as string;
    const content = body.content as string;
    const tags = body.tags as string; // JSON string
    const isFeaturedStr = body.isFeatured as string; // 'true' | 'false'
    const isHiddenStr = body.isHidden as string; // 'true' | 'false'
    const file = body.file as File;
    let image = body.image as string;

    if (!slug || !title || !description || !content) {
      return c.json({ error: "Kolom wajib tidak boleh kosong" }, 400);
    }

    const cleanSlug = slug.toLowerCase().replace(/[^a-z0-9-]/g, "");
    const isFeatured = isFeaturedStr === "true";
    const isHidden = isHiddenStr === "true";

    const rawDb = getDB();
    const isMock = !!(rawDb as any).isMock;

    // Handle file upload jika ada hero image kustom
    if (file && file.size > 0 && !isMock) {
      const cfEnv = getCfEnv();
      const bucket = cfEnv.GALLERY_BUCKET;
      if (!bucket) return c.json({ error: "R2 bucket tidak bound" }, 500);

      const fileExt = file.name.split('.').pop() || 'webp';
      const r2Key = `assets/blogs/${cleanSlug}/hero.${fileExt}`;
      const arrayBuffer = await file.arrayBuffer();

      await bucket.put(r2Key, arrayBuffer, {
        httpMetadata: { contentType: file.type || "image/webp" }
      });
      image = `/api/assets/${r2Key}`;
    } else if (file && file.size > 0 && isMock) {
      image = "/placeholder.jpg";
    }

    if (!image) {
      image = "/placeholder.jpg";
    }

    if (isMock) {
      const existing = mockBlogsList.find(b => b.slug === cleanSlug);
      if (existing) {
        return c.json({ error: "Slug blog sudah terdaftar, silakan gunakan slug lain." }, 400);
      }
      const newBlog = {
        id: Date.now(),
        slug: cleanSlug,
        title,
        subtitle: subtitle || "",
        description,
        summary: summary || description,
        image,
        content,
        tags: tags || "[]",
        isFeatured,
        isHidden,
        publishedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      };
      mockBlogsList.unshift(newBlog);
      return c.json({ success: true });
    }

    const db = drizzle(rawDb);

    // Cek slug unik
    const existing = await db.select().from(blogs).where(eq(blogs.slug, cleanSlug)).limit(1);
    if (existing.length > 0) {
      return c.json({ error: "Slug blog sudah terdaftar, silakan gunakan slug lain." }, 400);
    }

    await db.insert(blogs).values({
      slug: cleanSlug,
      title,
      subtitle: subtitle || null,
      description,
      summary: summary || description,
      image,
      content,
      tags: tags || "[]",
      isFeatured,
      isHidden,
    });

    try {
      const { logActivity } = await import("@/lib/activity");
      await logActivity("admin_create_blog", `Admin membuat blog baru: "${title}" (${cleanSlug})`);
    } catch (e) { }

    return c.json({ success: true });
  } catch (err: any) {
    console.error("Gagal membuat blog:", err);
    return c.json({ error: "Gagal menyimpan blog ke database", details: err.message }, 500);
  }
});

// 3. PUT /api/admin/blogs/:id (Perbarui blog)
app.put("/admin/blogs/:id", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  const id = parseInt(c.req.param("id"));

  try {
    const body = await c.req.parseBody();
    const slug = body.slug as string;
    const title = body.title as string;
    const subtitle = body.subtitle as string;
    const description = body.description as string;
    const summary = body.summary as string;
    const content = body.content as string;
    const tags = body.tags as string; // JSON string
    const isFeaturedStr = body.isFeatured as string; // 'true' | 'false'
    const isHiddenStr = body.isHidden as string; // 'true' | 'false'
    const file = body.file as File;
    let image = body.image as string;

    if (!slug || !title || !description || !content) {
      return c.json({ error: "Kolom wajib tidak boleh kosong" }, 400);
    }

    const cleanSlug = slug.toLowerCase().replace(/[^a-z0-9-]/g, "");
    const isFeatured = isFeaturedStr === "true";
    const isHidden = isHiddenStr === "true";

    const rawDb = getDB();
    const isMock = !!(rawDb as any).isMock;

    // Handle file upload jika ada file baru diunggah
    if (file && file.size > 0 && !isMock) {
      const cfEnv = getCfEnv();
      const bucket = cfEnv.GALLERY_BUCKET;
      if (!bucket) return c.json({ error: "R2 bucket tidak bound" }, 500);

      const fileExt = file.name.split('.').pop() || 'webp';
      const r2Key = `assets/blogs/${cleanSlug}/hero.${fileExt}`;
      const arrayBuffer = await file.arrayBuffer();

      await bucket.put(r2Key, arrayBuffer, {
        httpMetadata: { contentType: file.type || "image/webp" }
      });
      image = `/api/assets/${r2Key}`;
    } else if (file && file.size > 0 && isMock) {
      image = "/placeholder.jpg";
    }

    if (isMock) {
      const existing = mockBlogsList.find(b => b.slug === cleanSlug && b.id !== id);
      if (existing) {
        return c.json({ error: "Slug blog sudah terdaftar oleh blog lain." }, 400);
      }
      mockBlogsList = mockBlogsList.map(b =>
        b.id === id ? {
          ...b,
          slug: cleanSlug,
          title,
          subtitle: subtitle || "",
          description,
          summary: summary || description,
          image: image || b.image || "/placeholder.jpg",
          content,
          tags: tags || "[]",
          isFeatured,
          isHidden
        } : b
      );
      return c.json({ success: true });
    }

    const db = drizzle(rawDb);

    // Cek slug unik
    const existing = await db.select().from(blogs).where(eq(blogs.slug, cleanSlug)).limit(1);
    if (existing.length > 0 && existing[0].id !== id) {
      return c.json({ error: "Slug blog sudah terdaftar oleh blog lain." }, 400);
    }

    await db.update(blogs)
      .set({
        slug: cleanSlug,
        title,
        subtitle: subtitle || null,
        description,
        summary: summary || description,
        image: image || "/placeholder.jpg",
        content,
        tags: tags || "[]",
        isFeatured,
        isHidden,
      })
      .where(eq(blogs.id, id));

    try {
      const { logActivity } = await import("@/lib/activity");
      await logActivity("admin_update_blog", `Admin memperbarui blog: "${title}" (${cleanSlug})`);
    } catch (e) { }

    return c.json({ success: true });
  } catch (err: any) {
    console.error("Gagal memperbarui blog:", err);
    return c.json({ error: "Gagal memperbarui blog di database", details: err.message }, 500);
  }
});

// 4. POST /api/admin/blogs/delete (Hapus blog secara bulk)
app.post("/admin/blogs/delete", async (c) => {
  const authorized = await isAdmin(c);
  if (!authorized) return c.json({ error: "Unauthorized" }, 401);

  try {
    const body = await c.req.json();
    const { ids, slugs } = body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return c.json({ error: "Parameter ids wajib diisi" }, 400);
    }

    const rawDb = getDB();
    if ((rawDb as any).isMock) {
      mockBlogsList = mockBlogsList.filter(b => !ids.includes(b.id));
      return c.json({ success: true });
    }

    const cfEnv = getCfEnv();
    const bucket = cfEnv.GALLERY_BUCKET;

    const db = drizzle(rawDb);

    // 1. Hapus berkas R2 di folder assets/blogs/[slug] jika ada
    if (bucket && slugs && Array.isArray(slugs)) {
      for (const slug of slugs) {
        let response = await bucket.list({ prefix: `assets/blogs/${slug}/` });
        while (response.objects.length > 0) {
          const keys = response.objects.map((obj: any) => obj.key);
          await Promise.all(keys.map((key: any) => bucket.delete(key)));
          if (response.truncated) {
            response = await bucket.list({ prefix: `assets/blogs/${slug}/`, cursor: response.cursor });
          } else {
            break;
          }
        }
      }
    }

    // 2. Hapus data metadata blog dari database D1
    for (const id of ids) {
      await db.delete(blogs).where(eq(blogs.id, id));
    }

    try {
      const { logActivity } = await import("@/lib/activity");
      await logActivity("admin_delete_blogs", `Admin menghapus bulk ${ids.length} blog`);
    } catch (e) { }

    return c.json({ success: true });
  } catch (err: any) {
    console.error("Gagal menghapus blog secara bulk:", err);
    return c.json({ error: "Gagal menghapus blog dari database", details: err.message }, 500);
  }
});

// Fallback news list when Currents API is rate limited or fails
const fallbackNews = [
  {
    title: "Astro v6 introduces revolutionary performance optimizations for Island Architecture",
    author: "Tech Chronicles",
    url: "https://astro.build",
    timeAgo: "2h ago",
    image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=60"
  },
  {
    title: "Cloudflare Workers KV now features sub-millisecond global replication times",
    author: "Cloudflare Blog",
    url: "https://blog.cloudflare.com",
    timeAgo: "5h ago",
    image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=150&auto=format&fit=crop&q=60"
  },
  {
    title: "How Hono became the fastest web framework for serverless edge runtimes",
    author: "Edge Weekly",
    url: "https://hono.dev",
    timeAgo: "1d ago",
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=150&auto=format&fit=crop&q=60"
  }
];

// Endpoint: GET /api/news (Proxy Currents API dengan Cache KV 1 Jam)
app.get("/news", async (c) => {
  const cfEnv = getCfEnv();
  const apiKey = cfEnv.CURRENTS_API_KEY || import.meta.env.CURRENTS_API_KEY;

  console.log("[API GET /news] Request received");
  if (!apiKey) {
    console.error("[API GET /news] Currents API Key is missing!");
    console.log("[API GET /news] Returning fallback news due to missing API key.");
    return c.json(fallbackNews);
  }

  const kv = getKV();
  const CACHE_KEY = "currents_news_cache_v5";

  try {
    // 1. Coba ambil data dari KV Cache
    const cachedData = await kv.get(CACHE_KEY);
    if (cachedData) {
      try {
        console.log("[API GET /news] KV Cache Hit!");
        return c.json(JSON.parse(cachedData));
      } catch (parseErr) {
        console.warn("[API GET /news] Gagal parse cache, melakukan fetch ulang:", parseErr);
      }
    }

    console.log("[API GET /news] KV Cache Miss. Fetching from Currents API...");
    // 2. Jika tidak ada cache, panggil Currents API (filter kategori technology, science, sports, health)
    const response = await fetch(`https://api.currentsapi.services/v1/latest-news?language=en&category=technology,science,sports,health&apiKey=${apiKey}`);
    console.log(`[API GET /news] Currents API status: ${response.status}`);
    
    if (!response.ok) {
      const errText = await response.text();
      console.error(`[API GET /news] Currents API Error response: ${errText}`);
      console.log("[API GET /news] Returning fallback news due to non-ok API response.");
      return c.json(fallbackNews);
    }

    const data = await response.json() as any;
    
    if (data.status === "error") {
      console.error("[API GET /news] Currents API returned error status:", data.message);
      console.log("[API GET /news] Returning fallback news due to status: error in API response.");
      return c.json(fallbackNews);
    }

    const rawNewsList = data.news || [];
    console.log(`[API GET /news] Fetched ${rawNewsList.length} articles from Currents API.`);

    // Filter out promotional/deal articles (case-insensitive checks)
    const promoKeywords = [
      "deal", "promo", "discount", "sale", "save", "coupon", 
      "prime day", "buying guide", "best price", "shopping", 
      "gift guide", "black friday", "cyber monday", "offer", "shop"
    ];

    const filteredRawNews = rawNewsList.filter((item: any) => {
      // Filter out if no image or image is "None"
      const hasImage = item.image && item.image !== "None";
      if (!hasImage) {
        return false;
      }

      const titleLower = (item.title || "").toLowerCase();
      const descriptionLower = (item.description || "").toLowerCase();
      return !promoKeywords.some(keyword => 
        titleLower.includes(keyword) || descriptionLower.includes(keyword)
      );
    });

    console.log(`[API GET /news] Filtered out articles without images & promotional articles. Remaining: ${filteredRawNews.length}`);

    if (filteredRawNews.length === 0) {
      console.warn("[API GET /news] Currents API returned 0 articles after filtering. Returning fallback news.");
      return c.json(fallbackNews);
    }

    // 3. Olah & bersihkan data (Ambil seluruh artikel hasil filter)
    const mappedNews = filteredRawNews.map((item: any) => {
      const publishedDate = new Date(item.published);
      const diffMinutes = Math.floor((Date.now() - publishedDate.getTime()) / 60000);
      let timeAgo = "Just now";
      if (diffMinutes > 0 && diffMinutes < 60) {
        timeAgo = `${diffMinutes}m ago`;
      } else if (diffMinutes >= 60 && diffMinutes < 1440) {
        timeAgo = `${Math.floor(diffMinutes / 60)}h ago`;
      } else if (diffMinutes >= 1440) {
        timeAgo = `${Math.floor(diffMinutes / 1440)}d ago`;
      }

      return {
        title: item.title,
        author: item.author || "Global News",
        url: item.url,
        timeAgo: timeAgo,
        image: item.image
      };
    });

    // 4. Simpan hasil olahan ke KV Cache selama 1 jam (3600 detik)
    if (mappedNews.length > 0) {
      console.log("[API GET /news] Saving news to KV cache.");
      await kv.put("currents_news_cache_v5", JSON.stringify(mappedNews), { expirationTtl: 3600 });
    }

    return c.json(mappedNews);
  } catch (err: any) {
    console.error("[API GET /news] Gagal memproses berita:", err);
    console.log("[API GET /news] Returning fallback news due to exception.");
    return c.json(fallbackNews);
  }
});

export type AppType = typeof app;
export const ALL = async (context: any) => {
  return app.fetch(context.request, context.locals);
};
