import { glob } from 'astro/loaders'
import { defineCollection } from 'astro:content'
import { z } from 'astro/zod'

const posts = defineCollection({
  loader: glob({
    base: './src/content/posts',
    pattern: ['**/*.{md,mdx}', '!__archive/**', '!_archive/**'],
  }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    track: z.enum(['engineering', 'thinking', 'philosophy', 'psychology', 'health', 'work', 'games']),
    topic: z.string().optional(),
    series: z.string().optional(),
    // Reading order inside a series; posts without it fall back to date order.
    seriesOrder: z.number().optional(),
    // "先看结论" — a short list of takeaways rendered above the article body.
    keyPoints: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    slug: z.string(),
    legacyPaths: z.array(z.string()).default([]),
  }),
})

export const collections = {
  posts,
}
