// src/pages/sitemap.xml.ts
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const prerender = true;

interface SitemapEntry {
  loc: string;
  lastmod: string;
  changefreq: 'daily' | 'weekly' | 'monthly' | 'yearly';
  priority: string;
}

const xmlEsc = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

export const GET: APIRoute = async ({ site }) => {
  const origin = (site?.origin || 'https://dubaifares.com').replace(/\/$/, '');
  const formatDubaiISO = (dt: Date) =>
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dubai' }).format(dt);
  const todayISO = formatDubaiISO(new Date());

  const urls: SitemapEntry[] = [];
  const seen = new Set<string>();

  const addUrl = (entry: SitemapEntry) => {
    if (seen.has(entry.loc)) return;
    seen.add(entry.loc);
    urls.push(entry);
  };

  // Core Static Pages
  addUrl({ loc: `${origin}/`, lastmod: todayISO, changefreq: 'daily', priority: '1.0' });
  addUrl({ loc: `${origin}/flights/`, lastmod: todayISO, changefreq: 'weekly', priority: '0.9' });
  addUrl({ loc: `${origin}/blog/`, lastmod: todayISO, changefreq: 'weekly', priority: '0.9' });
  addUrl({ loc: `${origin}/tools/`, lastmod: todayISO, changefreq: 'monthly', priority: '0.8' });
  addUrl({
    loc: `${origin}/tools/dxb-customs-baggage-checker/`,
    lastmod: todayISO,
    changefreq: 'monthly',
    priority: '0.8',
  });
  addUrl({
    loc: `${origin}/tools/dubai-transit-transfer-checker/`,
    lastmod: todayISO,
    changefreq: 'monthly',
    priority: '0.8',
  });

  // Info & Legal Pages
  addUrl({ loc: `${origin}/about/`, lastmod: todayISO, changefreq: 'monthly', priority: '0.5' });
  addUrl({ loc: `${origin}/contact/`, lastmod: todayISO, changefreq: 'monthly', priority: '0.5' });
  addUrl({ loc: `${origin}/privacy-policy/`, lastmod: todayISO, changefreq: 'yearly', priority: '0.3' });
  addUrl({ loc: `${origin}/terms/`, lastmod: todayISO, changefreq: 'yearly', priority: '0.3' });
  addUrl({ loc: `${origin}/airlines/`, lastmod: todayISO, changefreq: 'weekly', priority: '0.8' });
  // Published Flight Route Pages
  try {
    const routes = (await getCollection('routes', ({ data }) => data.published !== false)).sort(
      (a, b) => a.id.localeCompare(b.id)
    );
    for (const r of routes) {
      const slug = r.id.replace(/\.(md|mdx)$/i, '').replace(/^\/+|\/+$/g, '');
      const updatedAt = r.data.updatedAt;
      const lastmod =
        updatedAt instanceof Date && !Number.isNaN(updatedAt.getTime())
          ? formatDubaiISO(updatedAt)
          : todayISO;
      addUrl({
        loc: `${origin}/flights/${slug}/`,
        lastmod,
        changefreq: 'weekly',
        priority: '0.9',
      });
    }
  } catch {}

  // Published Blog Articles
  try {
    const posts = (await getCollection('blog', ({ data }) => data.published !== false)).sort(
      (a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime()
    );
    for (const p of posts) {
      const slug = p.id.replace(/\.(md|mdx)$/i, '').replace(/^\/+|\/+$/g, '');
      const pubDate = p.data.pubDate;
      const lastmod =
        pubDate instanceof Date && !Number.isNaN(pubDate.getTime())
          ? pubDate.toISOString().split('T')[0]
          : todayISO;
      addUrl({
        loc: `${origin}/blog/${slug}/`,
        lastmod,
        changefreq: 'monthly',
        priority: '0.8',
      });
    }
  } catch {}

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${xmlEsc(u.loc)}</loc>
    <lastmod>${xmlEsc(u.lastmod)}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
