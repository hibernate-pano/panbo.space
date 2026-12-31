/**
 * Drop Astro's content-layer cache before a production build.
 *
 * Astro keys the cache in `node_modules/.astro/data-store.json` by content
 * source and site config, not by the rehype plugin source. On Vercel the
 * build cache restores `node_modules` from the previous deployment, so a
 * change to `src/plugins/rehype-editorial.mjs` alone would be ignored and
 * the site would keep shipping the old rendered HTML. Rebuilding the store
 * takes a couple of seconds and keeps every build faithful to the source.
 */
import { rmSync } from 'node:fs'
import { resolve } from 'node:path'

rmSync(resolve(process.cwd(), 'node_modules/.astro/data-store.json'), { force: true })
