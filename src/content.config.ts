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
    /* A feature takes one column and two rows: the only way to make one
       piece read larger while everything else keeps the same rhythm. */
    feature: z.boolean().default(false),
    /* Pale pieces are kept apart, because two white backgrounds side by
       side read as one wide empty tile with a seam down it. */
    tone: z.enum(['light', 'dark']).default('light'),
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
    /* A feature takes one column and two rows: the only way to make one
       piece read larger while everything else keeps the same rhythm. */
    feature: z.boolean().default(false),
    /* Pale pieces are kept apart, because two white backgrounds side by
       side read as one wide empty tile with a seam down it. */
    tone: z.enum(['light', 'dark']).default('light'),
    /* What kind of work this is. The gallery interleaves the families so
       two illustrations never land side by side, however many are added. */
    family: z.enum(['product', 'system', 'craft', 'illustration']).default('product'),
    /* contain insets the piece on its panel; cover fills the tile. */
    fit: z.enum(['cover', 'contain']).default('cover'),
    /* Every piece sits on a panel, so nothing floats on bare paper. */
    bg: z.string().optional(),
    /* phone wraps a bare screen capture in a drawn handset. baked means the
       artwork already has a device in it, so no frame is drawn — but it still
       leads the gallery, because a phone mockup is the thing worth opening on. */
    device: z.enum(['none', 'phone', 'baked', 'mockup']).default('none'),
    /* With device: mockup, this image is laid over the loop and the loop
       plays in the window its screen fill left behind. */
    frame: z.string().optional(),
    href: z.string().optional(),
    order: z.number().default(50),
    /* A 1-based slot this piece must occupy, counting across the laid-out
       gallery. The dealer fills everything around it, so one piece can be
       held at the top of the wall without the rest being listed by hand. */
    pin: z.number().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { work, writing, gallery, grid };
