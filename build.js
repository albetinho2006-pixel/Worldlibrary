'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');

const SITE_URL = (process.env.SITE_URL || 'https://worldlibrary.vercel.app').trim().replace(/\/$/, '');
const ROOT = process.cwd();

async function walkHtml(dir) {
  let entries;
  try { entries = await fs.readdir(dir, { withFileTypes: true }); }
  catch (e) { if (e.code === 'ENOENT') return []; throw e; }
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walkHtml(full));
    else if (entry.isFile() && entry.name.endsWith('.html')) files.push(full);
  }
  return files;
}

async function main() {
  const htmlFiles = [path.join(ROOT, 'index.html'), ...await walkHtml(path.join(ROOT, 'books'))];
  for (const file of htmlFiles) {
    let html = await fs.readFile(file, 'utf8');
    const isBook = file.includes(`${path.sep}books${path.sep}`);
    if (isBook) {
      const slug = path.basename(file, '.html');
      const canonical = `${SITE_URL}/books/${slug}.html`;
      html = html.replace(/<link rel="canonical" href="[^"]*">/i, `<link rel="canonical" href="${canonical}">`);
      html = html.replace(/(<meta property="og:url" content=")[^"]*(">)/i, `$1${canonical}$2`);
      html = html.replace(/https?:\/\/[^/]+\/books\//g, `${SITE_URL}/books/`);
    } else {
      html = html.replace(/<link rel="canonical" href="[^"]*">/i, `<link rel="canonical" href="${SITE_URL}/">`);
      html = html.replace(/(<meta property="og:url" content=")[^"]*(">)/i, `$1${SITE_URL}/$2`);
    }
    await fs.writeFile(file, html, 'utf8');
  }

  const robots = `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`;
  await fs.writeFile(path.join(ROOT, 'robots.txt'), robots, 'utf8');

  const sitemapPath = path.join(ROOT, 'sitemap.xml');
  let sitemap = await fs.readFile(sitemapPath, 'utf8');
  sitemap = sitemap.replace(/<loc>https?:\/\/[^<]+<\/loc>/g, match => {
    const value = match.slice(5, -6);
    const url = new URL(value);
    return `<loc>${SITE_URL}${url.pathname}${url.search}</loc>`;
  });
  await fs.writeFile(sitemapPath, sitemap, 'utf8');
  console.log(`WorldLibrary Vercel build metadata prepared for ${SITE_URL}`);
}

main().catch(error => { console.error(error); process.exit(1); });
