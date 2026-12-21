// src/pages/llms.txt.ts
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async () => {
  const routes = (await getCollection('routes', ({ data }) => data.published !== false));
  const posts = (await getCollection('blog', ({ data }) => data.published !== false));

  const routeLinks = routes
    .map(
      (r) =>
        `- [${r.data.originCity} to ${r.data.destCity} (${r.data.originCode} → ${r.data.destCode})](https://dhakaflights.com/flights/${r.id}/): ${r.data.description}`
    )
    .join('\n');

  const blogLinks = posts
    .map(
      (p) => `- [${p.data.title}](https://dhakaflights.com/blog/${p.id}/): ${p.data.description}`
    )
    .join('\n');

  const content = `# DhakaFlights.com

> Flight route comparison, airport guides, baggage rules, and travel information for inbound flights to Dhaka (DAC), Sylhet (ZYL), and Chattogram (CGP), Bangladesh from the UK, USA, Canada, Europe, Middle East, and Asia.

## Key Route Guides
${routeLinks}

## Travel Blog & Guides
${blogLinks}

## Traveler Resources & Tools
- [All Flight Routes](https://dhakaflights.com/flights/): Browse all international flight routes to Bangladesh.
- [Flight Search](https://search.dhakaflights.com/): Compare live flight fares and schedules to Dhaka.
`;

  return new Response(content, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
