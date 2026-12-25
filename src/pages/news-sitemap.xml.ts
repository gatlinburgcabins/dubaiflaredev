// src/pages/news-sitemap.xml.ts — Google News Sitemap (Last 48 Hours)
import type { APIRoute } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';

export const prerender = true;

const xmlEsc = (s: string) =>
  String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

export const GET: APIRoute = async ({ site }) => {
  const origin = (site?.origin || 'https://dubaifares.com').replace(/\/$/, '');
  const nowMs = Date.now();
  const MAX_AGE_MS = 48 * 3600 * 1000;

  let posts: CollectionEntry<'blog'>[] = [];
  try {
    posts = (await getCollection('blog', ({ data }) => data.published !== false))
      .filter((p) => p.data.isNews === true || p.data.category === 'travel-news')
      .filter((p) => {
        const pubMs = p.data.pubDate?.getTime?.();
        if (!Number.isFinite(pubMs)) return false;
        const ageMs = nowMs - pubMs;
        return ageMs >= -300_000 && ageMs <= MAX_AGE_MS;
      })
      .sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime())
      .slice(0, 1000);
  } catch {
    posts = [];
  }

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${posts
  .map((post) => {
    const slug = post.id.replace(/\.(md|mdx)$/i, '').replace(/^\/+|\/+$/g, '');
    const loc = `${origin}/blog/${slug}/`;
    const pubISO = post.data.pubDate.toISOString();
    const headline = (post.data.newsHeadline || post.data.title).trim().slice(0, 110);

    return `  <url>
    <loc>${xmlEsc(loc)}</loc>
    <news:news>
      <news:publication>
        <news:name>DubaiFares</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${xmlEsc(pubISO)}</news:publication_date>
      <news:title>${xmlEsc(headline)}</news:title>
    </news:news>
  </url>`;
  })
  .join('\n')}
</urlset>
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
