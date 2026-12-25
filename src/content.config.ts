// src/content.config.ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    shortTitle: z.string().optional().nullable(),
    newsHeadline: z.string().optional().nullable(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedAt: z.coerce.date().optional().nullable(),
    author: z.string().default('Mohammed Rakib'),
    category: z
      .enum(['airport-safety', 'travel-news', 'airline-guides', 'flight-tips'])
      .default('travel-news'),
    isNews: z.boolean().default(false),
    safetyTipOrder: z.string().optional().nullable(),
    coverImage: z.string().optional().nullable(),
    featured: z.boolean().default(false),
    published: z.boolean().default(true),
  }),
});

const routes = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/routes' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    updatedAt: z.coerce.date().optional().nullable(),
    heroImage: z.string().optional().nullable(),
    corridorHighlight: z.string().optional().nullable(),
    showPlaybook: z.boolean().nullable().default(true),
    playbookEyebrow: z.string().optional().nullable(),
    playbookHeading: z.string().optional().nullable(),
    playbookSubtitle: z.string().optional().nullable(),
    playbookCards: z
      .array(
        z.object({
          tag: z.string(),
          title: z.string(),
          body: z.string(),
        })
      )
      .optional()
      .nullable(),
    originCode: z.string().default('LHR'),
    originCity: z.string().default('London'),
    originAirport: z.string().optional().nullable(),
    originCountry: z.string().optional().nullable(),
    destCode: z.string().default('DXB'),
    destCity: z.string().default('Dubai'),
    destAirport: z.string().optional().nullable(),
    distance: z.string().optional().nullable(),
    timeDiff: z.string().optional().nullable(),
    duration: z.string().optional().nullable(),
    direct: z.boolean().default(true),
    typicalFare: z.string().optional().nullable(),
    routeSummary: z.string().optional().nullable(),
    airlines: z.string().optional().nullable(),
    airlineOptions: z
      .array(
        z.object({
          code: z.string(),
          name: z.string(),
          stops: z.string(),
          duration: z.string(),
          baggage: z.string().optional().nullable(),
          note: z.string().optional().nullable(),
          badge: z.string().optional().nullable(),
        })
      )
      .optional()
      .nullable(),
    bestMonths: z.string().optional().nullable(),
    cheapMonths: z.array(z.string()).optional().nullable(),
    peakMonths: z.array(z.string()).optional().nullable(),
    tips: z.array(z.string()).optional().nullable(),
    faqs: z
      .array(
        z.object({
          q: z.string(),
          a: z.string(),
        })
      )
      .optional()
      .nullable(),
    sources: z
      .array(
        z.object({
          title: z.string(),
          description: z.string().optional().nullable(),
          domain: z.string().optional().nullable(),
          url: z.string(),
        })
      )
      .optional()
      .nullable(),
    startingFare: z.preprocess(
      (val) => (val === '' || val === null || val === undefined ? undefined : Number(val)),
      z.number().positive().optional()
    ),
    currency: z.string().optional().nullable(),
    published: z.boolean().default(true),
  }),
});

export const collections = { blog, routes };
