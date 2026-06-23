import * as fs from 'fs';
import * as path from 'path';

const BLOGS_DIR = path.resolve('src/content/blogs');
const OUTPUT_SQL = path.resolve('scratch/migrate-blogs.sql');

// Simple frontmatter parser
function parseMDX(filePath: string) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const slug = path.basename(filePath, '.mdx');
  
  const frontmatterMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!frontmatterMatch) {
    return null;
  }
  
  const frontmatterBlock = frontmatterMatch[1];
  const bodyContent = content.substring(frontmatterMatch[0].length).trim();
  
  const metadata: Record<string, string> = {};
  frontmatterBlock.split('\n').forEach((line) => {
    const parts = line.split(':');
    if (parts.length >= 2) {
      const key = parts[0].trim();
      let value = parts.slice(1).join(':').trim();
      // Clean quotes
      if (value.startsWith('"') && value.endsWith('"')) {
        value = value.slice(1, -1);
      } else if (value.startsWith("'") && value.endsWith("'")) {
        value = value.slice(1, -1);
      }
      metadata[key] = value;
    }
  });

  return {
    slug,
    title: metadata.title || slug.replace(/-/g, ' '),
    subtitle: metadata.subtitle || '',
    description: metadata.description || '',
    summary: metadata.summary || metadata.description || '',
    publishedAt: metadata.pubDate ? new Date(metadata.pubDate).toISOString() : new Date().toISOString(),
    image: metadata.image || '',
    tags: JSON.stringify(metadata.category ? [metadata.category.toLowerCase()] : ['general']),
    content: bodyContent,
  };
}

// Escape SQLite string
function escapeSqlString(str: string): string {
  return str.replace(/'/g, "''");
}

function run() {
  console.log(`Starting migration scan in: ${BLOGS_DIR}`);
  if (!fs.existsSync(BLOGS_DIR)) {
    console.error('Blogs directory does not exist!');
    return;
  }

  const files = fs.readdirSync(BLOGS_DIR).filter(f => f.endsWith('.mdx'));
  console.log(`Found ${files.length} mdx files to migrate.`);

  let sqlOutput = '-- Auto-generated blog migration script\n\n';

  for (const file of files) {
    const filePath = path.join(BLOGS_DIR, file);
    const parsed = parseMDX(filePath);
    if (!parsed) {
      console.warn(`Skipped: ${file} (could not parse frontmatter)`);
      continue;
    }

    const { slug, title, subtitle, description, summary, publishedAt, image, tags, content } = parsed;

    const query = `INSERT INTO blogs (slug, title, subtitle, description, summary, published_at, image, tags, content, is_featured, is_hidden) VALUES (
  '${escapeSqlString(slug)}',
  '${escapeSqlString(title)}',
  '${escapeSqlString(subtitle)}',
  '${escapeSqlString(description)}',
  '${escapeSqlString(summary)}',
  '${escapeSqlString(publishedAt)}',
  '${escapeSqlString(image)}',
  '${escapeSqlString(tags)}',
  '${escapeSqlString(content)}',
  0,
  0
) ON CONFLICT(slug) DO UPDATE SET
  title = excluded.title,
  subtitle = excluded.subtitle,
  description = excluded.description,
  summary = excluded.summary,
  published_at = excluded.published_at,
  image = excluded.image,
  tags = excluded.tags,
  content = excluded.content;
\n`;

    sqlOutput += query;
    console.log(`Parsed: ${title} (${slug})`);
  }

  // Ensure scratch directory exists
  const scratchDir = path.dirname(OUTPUT_SQL);
  if (!fs.existsSync(scratchDir)) {
    fs.mkdirSync(scratchDir, { recursive: true });
  }

  fs.writeFileSync(OUTPUT_SQL, sqlOutput, 'utf-8');
  console.log(`✅ Success! SQL migration script written to: ${OUTPUT_SQL}`);
  console.log('You can now run:');
  console.log('  bun x wrangler d1 execute prod-porto-db --local --file=scratch/migrate-blogs.sql');
  console.log('  bun x wrangler d1 execute prod-porto-db --remote --file=scratch/migrate-blogs.sql');
}

run();
