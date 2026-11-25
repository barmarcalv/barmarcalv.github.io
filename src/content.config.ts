import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const work = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/work' }),
  schema: z.object({
    title: z.string(),
    tagline: z.string(),
    org: z.string(),
    role: z.string(),
    years: z.string(),
    order: z.number(),
    summary: z.string(),
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    links: z
      .array(z.object({ label: z.string(), href: z.string() }))
      .default([]),
    /* The at-a-glance strip at the top of an opened case. */
    caseFacts: z
      .array(z.object({ label: z.string(), value: z.string() }))
      .default([]),
    draft: z.boolean().default(false),
  }),
});

const writing = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    kind: z.enum(['Article', 'Talk', 'Podcast', 'Teaching']),
    venue: z.string(),
    date: z.string(),
    href: z.string(),
    blurb: z.string().optional(),
    lang: z.string().default('English'),
  }),
});

const gallery = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/gallery' }),
  schema: z.object({
    title: z.string(),
    section: z.enum(['illustration', 'other']),
    year: z.string().optional(),
    kind: z.string().optional(),
    image: z.string().optional(),
    alt: z.string().optional(),
    href: z.string().optional(),
    ratio: z.string().default('4 / 5'),
    order: z.number().default(50),
  }),
});

/**
 * The home gallery. Each piece declares how many of the 12 columns it takes
 * and its own true proportion, so an icon sheet, a phone recording and a
 * portrait illustration can share a grid without any of them being cropped
 * to fit someone else's shape.
 */
const grid = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/grid' }),
  schema: z.object({
    title: z.string(),
    alt: z.string().optional(),
    /* image | video */
    media: z.enum(['image', 'video']).default('image'),
    src: z.string().optional(),
    /* First frame, shown while a video loads and if it cannot play. */
    poster: z.string().optional(),
    /* Columns out of 12. */
    span: z.number().min(2).max(12).default(4),
    ratio: z.string().default('4 / 5'),
    /* contain + bg for anything with its own margins: icon sheets, logos. */
    fit: z.enum(['cover', 'contain']).default('cover'),
    bg: z.string().optional(),
    /* Wraps a bare phone screen in a drawn frame. */
    device: z.enum(['none', 'phone']).default('none'),
    href: z.string().optional(),
    order: z.number().default(50),
    draft: z.boolean().default(false),
  }),
});

export const collections = { work, writing, gallery, grid };
