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
    /* One number the case is proud of, set under the prose. */
    stat: z.string().optional(),
    /* Measured results, one row each. A case with these gives its right
       column over to them and keeps the prose in a single column; a case
       with only a stat lets the prose run across both. */
    metrics: z
      .array(z.object({ label: z.string(), value: z.string(), note: z.string().optional() }))
      .default([]),
    /* The strip of work under the prose. Three columns: square is one cell,
       tall is one column over two rows, big is two by two. */
    media: z
      .array(
        z.object({
          src: z.string().optional(),
          alt: z.string().optional(),
          span: z.enum(['square', 'tall', 'big']).default('square'),
          /* contain keeps the whole shot on its panel, which is what a
             screenshot of a different proportion needs; cover fills the
             slot, for artwork composed to bleed. */
          fit: z.enum(['cover', 'contain']).default('cover'),
          /* Room between the shot and the edge of its panel. Artwork that
             already carries its own margin does not want any. */
          pad: z.boolean().default(false),
          bg: z.string().optional(),
        })
      )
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
    /* The proportion a piece is shown at. An illustration drawn as a print
       is not the same shape as a photograph of one. */
    ratio: z.string().default('4 / 5'),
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
 * The home gallery. The square pieces come first, in the order their own
 * `order` gives, and the pieces that keep their true proportion close the
 * wall in one justified strip, so an illustration drawn tall is not cropped
 * square to sit in the grid.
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
    /* square sits in the grid. natural keeps the artwork's own proportion
       and joins the strip at the foot of the wall, where a row of pieces
       share one height at whatever widths their shapes ask for. */
    shape: z.enum(['square', 'natural']).default('square'),
    /* Width over height of the artwork, needed only by a natural piece:
       it is what decides that piece's share of its row. */
    ar: z.number().optional(),
    /* contain insets the piece on its panel; cover fills the tile. */
    fit: z.enum(['cover', 'contain']).default('cover'),
    /* Every piece sits on a panel, so nothing floats on bare paper. */
    bg: z.string().optional(),
    /* Artwork with no background of its own is composited onto bg when the
       image is built, so the panel is part of the file. This keeps room
       between the artwork and the edge of the tile as well. */
    pad: z.boolean().default(false),
    /* phone wraps a bare screen capture in a drawn handset. baked means the
       artwork already has a device in it, so no frame is drawn. */
    device: z.enum(['none', 'phone', 'baked', 'mockup']).default('none'),
    /* With device: mockup, this image is laid over the loop and the loop
       plays in the window its screen fill left behind. */
    frame: z.string().optional(),
    href: z.string().optional(),
    /* The gallery is laid out in this order, lowest first. */
    order: z.number().default(50),
    draft: z.boolean().default(false),
  }),
});

export const collections = { work, writing, gallery, grid };
