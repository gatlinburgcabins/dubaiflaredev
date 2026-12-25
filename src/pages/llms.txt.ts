// src/pages/llms.txt.ts
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const prerender = true;

export const GET: APIRoute = async ({ site }) => {
  const origin = (site?.origin || 'https://dubaifares.com').replace(/\/$/, '');

  let routes: any[] = [];
  let posts: any[] = [];

  try {
    routes = (await getCollection('routes', ({ data }) => data.published !== false)).sort((a, b) =>
      String(a.data.originCity || a.id).localeCompare(String(b.data.originCity || b.id))
    );
  } catch {
    routes = [];
  }

  try {
    posts = (await getCollection('blog', ({ data }) => data.published !== false)).sort(
      (a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime()
    );
  } catch {
    posts = [];
  }

  const cleanSlug = (id: string) =>
    id.replace(/\.(md|mdx)$/i, '').replace(/^\/+|\/+$/g, '');

  const routeLinks = routes.length
    ? routes
        .map(
          (r) =>
            `- [${r.data.originCity} to ${r.data.destCity} (${r.data.originCode} → ${r.data.destCode})](${origin}/flights/${cleanSlug(r.id)}/): ${r.data.description}`
        )
        .join('\n')
    : `- [All Dubai Flight Routes](${origin}/flights/): Browse all international flight routes to Dubai (DXB) and the UAE.`;

  const blogLinks = posts.length
    ? posts
        .map(
          (p) => `- [${p.data.title}](${origin}/blog/${cleanSlug(p.id)}/): ${p.data.description}`
        )
        .join('\n')
    : `- [Dubai Travel Blog & DXB Guides](${origin}/blog/): Terminal guides, UAE entry rules, and airfare tips.`;

  const content = `# DubaiFares.com

> Independent flight comparison platform, DXB terminal guides, Dubai Customs allowances, and travel information for international flights to Dubai (DXB), Al Maktoum (DWC), Abu Dhabi (AUH), and Sharjah (SHJ) from the UK, USA, India, Pakistan, Europe, Canada, and Asia.

## Key Route Guides
${routeLinks}

## Travel Blog & Guides
${blogLinks}

## Traveler Resources & Tools
- [All Flight Routes to Dubai](${origin}/flights/): Compare airlines, baggage rules, and seasonal fares to Dubai (DXB) & UAE.
- [DXB Customs & Baggage Checker](${origin}/tools/dxb-customs-baggage-checker/): Interactive calculator for Dubai duty-free limits (AED 3,000 gifts, 200 cigarettes, 4L alcohol, AED 60,000+ cash, medicines & restricted items).
- [Dubai Transit Visa & DXB Transfer Planner](${origin}/tools/dubai-transit-transfer-checker/): Check UAE Visa-on-Arrival, Indian US/UK/EU permit rules, airside transit exemptions, and DXB Terminal 1/2/3 or DWC connection times.
- [Live Flight Search](https://search.dubaifares.com/): Compare live non-stop and 1-stop fares to Dubai.
- [About DubaiFares.com](${origin}/about/) | [Contact Us](${origin}/contact/)
`;

  return new Response(content, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
